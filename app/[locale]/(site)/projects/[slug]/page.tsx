import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getIndustries, getServices, getSiteContent } from "@/lib/content";
import { defaultLocale, enabledLocaleCodes } from "@/lib/locale";
import { projectCanonical } from "@/lib/canonical";
import {
  findProjectElsewhere,
  getProject,
  getProjectByPreviousSlug,
  getPublishedProjects,
  type Project,
} from "@/lib/projects";
import { buildProjectJsonLd, resolveSeo } from "@/lib/project-seo";
import { breadcrumbJsonLd, buildMetadata, ogTypeForSchema } from "@/lib/seo";
import { getSiteUrl } from "@/lib/env";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/seo/JsonLd";
import { HeroTint } from "@/components/ui/HeroTint";
import { normalizeHeroBg } from "@/lib/hero-tint";
import { ProjectBlocks } from "@/components/projects/ProjectBlocks";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { FadeIn } from "@/components/motion/HeroSequence";
import { SwiftUpText } from "@/components/motion/SwiftUpText";
import { revealOnLoadClass } from "@/components/motion/attachReveal";
import { ParallaxRichText } from "@/components/projects/ParallaxRichText";
import { MediaLightbox } from "@/components/projects/MediaLightbox";
import { ProjectSidebar, getProjectSidebarData } from "@/components/projects/ProjectSidebar";
import { ProjectCta } from "@/components/projects/ProjectCta";
import { GalleryMarquee } from "@/components/projects/GalleryMarquee";
import { MoreGalleryWork } from "@/components/projects/MoreGalleryWork";
import { protectAudioInHtml } from "@/lib/protected-media";
import { projectImages } from "@/lib/project-gallery";
import styles from "./page.module.css";

/**
 * Case studies live in Supabase and are published from /admin, so unlike every
 * other route here this one keeps dynamicParams on: a project published a
 * minute ago must resolve without a redeploy. generateStaticParams still
 * prerenders everything live at build time, and the admin's revalidateTag
 * keeps those pages current.
 */
export async function generateStaticParams() {
  const perLocale = await Promise.all(
    enabledLocaleCodes.map(async (locale) => {
      try {
        const projects = await getPublishedProjects(locale);
        return projects.map((project) => ({ locale, slug: project.slug }));
      } catch (error) {
        // Prerendering is an optimisation here, not the mechanism: dynamicParams
        // is on, so anything not listed still renders on demand. Without this
        // catch a Supabase blip during a build fails the whole deployment —
        // which happened once while developing this. Losing the prerender is a
        // far better outcome than losing the deploy.
        console.error(`[projects] could not list ${locale} for prerender`, error);
        return [];
      }
    }),
  );
  return perLocale.flat();
}

export const dynamicParams = true;

/** Same safety net as the listing — see app/[locale]/projects/page.tsx. */
export const revalidate = 300;

type PageParams = { locale: string; slug: string };

/** Only published projects are public; drafts 404 exactly like a bad slug. */
async function findPublished(locale: string, slug: string): Promise<Project | undefined> {
  const project = await getProject(locale, slug);
  return project && project.status === "published" ? project : undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await findPublished(locale, slug);
  if (!project) return {};

  const seo = resolveSeo(project);
  // hreflang only for locales where this exact URL is a live page. Projects are
  // written per locale and many exist in one market only (or carry a localised
  // slug), so listing every locale would point search engines at 404s.
  const live = await Promise.all(
    enabledLocaleCodes.map(async (code) => {
      if (code === locale) return code;
      try {
        const other = await getProject(code, project.slug);
        return other && other.status === "published" && !other.noindex ? code : null;
      } catch {
        return null;
      }
    }),
  );
  // The declared share-image size is only trustworthy when the share image is the hero.
  const ogIsHero = !!project.heroImage && seo.ogImage === project.heroImage;
  return buildMetadata({
    locale,
    path: `/projects/${slug}`,
    title: seo.metaTitle,
    description: seo.metaDescription,
    ogImage: seo.ogImage,
    ogImageWidth: ogIsHero ? (project.heroImageWidth ?? undefined) : undefined,
    ogImageHeight: ogIsHero ? (project.heroImageHeight ?? undefined) : undefined,
    ogImageAlt: ogIsHero ? (project.heroImageAlt ?? project.title) : project.title,
    locales: live.filter((code): code is string => code !== null),
    canonicalLocale: projectCanonical(live.includes(defaultLocale)),
    ogType: ogTypeForSchema(project.schemaType),
    // A real hero earns the large card; without one the summary card is honest.
    twitterCard: project.heroImage ? "summary_large_image" : "summary",
    noindex: project.noindex,
    canonicalOverride: project.canonicalUrl ?? undefined,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { locale, slug } = await params;
  const project = await findPublished(locale, slug);

  if (!project) {
    // The slug may be one this project used to answer to — the admin keeps that
    // history in previous_slugs, so a rename 301s instead of breaking the URL.
    const renamed = await getProjectByPreviousSlug(locale, slug);
    if (renamed && renamed.status === "published") {
      permanentRedirect(`/${locale}/projects/${renamed.slug}`);
    }
    // Another market's project under this market's prefix: send it home.
    const elsewhere = await findProjectElsewhere(locale, slug);
    if (elsewhere) {
      permanentRedirect(`/${elsewhere.locale}/projects/${elsewhere.slug}`);
    }
    notFound();
  }

  const site = getSiteContent(locale);
  const label = site.projectsPage.label;
  const siteUrl = getSiteUrl();
  const localePrefix = `/${locale}`;
  const inDefaultLocale = await findPublished(defaultLocale, project.slug).catch(() => undefined);
  const canonicalCode = projectCanonical(!!inDefaultLocale && !inDefaultLocale.noindex)(locale);
  const canonical = project.canonicalUrl || `${siteUrl}/${canonicalCode}/projects/${project.slug}`;

  const structuredData = (
    <>
      <JsonLd data={buildProjectJsonLd(siteUrl, locale, canonical, project)} />
      <JsonLd
        data={breadcrumbJsonLd(siteUrl, [
          { name: site.common.home, path: localePrefix },
          { name: label, path: `${localePrefix}/projects` },
          { name: project.title, path: `${localePrefix}/projects/${project.slug}` },
        ])}
      />
    </>
  );

  // Image-only project (rich text off in the admin: graphic design, motion):
  // the images are the page. A marquee row of them leads, then the title, then
  // more of the same service. No body, blocks or sidebar.
  if (!project.richText) {
    const images = projectImages(project);
    const serviceName =
      getServices(locale).find((service) => service.slug === project.service)?.name ?? project.service;
    const industryName =
      getIndustries(locale).find((industry) => industry.slug === project.category)?.name ?? project.category;

    return (
      <>
        {structuredData}
        <HeroTint color={project.heroBg} />
        <article className={styles.article} data-lightbox="">
          <MediaLightbox labels={site.projectsPage.lightbox} />
          <div className={styles.heroBand} data-hero-band="" data-tinted={normalizeHeroBg(project.heroBg) ? "" : undefined}>
            {project.customHead && (
              <div hidden dangerouslySetInnerHTML={{ __html: project.customHead }} />
            )}
            {images.length > 0 && (
              <div className={revealOnLoadClass}>
                <GalleryMarquee images={images} labels={site.projectsPage.gallery} />
              </div>
            )}
            <Container>
              <div className={styles.galleryIntro}>
                <p className={styles.meta}>
                  <FadeIn as="span" whenVisible>
                    {industryName} · {serviceName}
                  </FadeIn>
                </p>
                <h1 className={styles.galleryTitle}>
                  <SwiftUpText text={project.title} whenVisible />
                </h1>
                {project.summary && (
                  <p className={styles.summary}>
                    <SwiftUpText text={project.summary} whenVisible lineDelay={0.12} delay={0.2} />
                  </p>
                )}
              </div>
            </Container>
          </div>

          <MoreGalleryWork locale={locale} project={project} />

          <Container>
            <p className={styles.back}>
              <Link href={`${localePrefix}/projects`}>← {label}</Link>
            </p>
          </Container>
        </article>

        <ProjectCta locale={locale} />

        {project.customBody && (
          <div dangerouslySetInnerHTML={{ __html: project.customBody }} />
        )}
      </>
    );
  }

  const sidebar = await getProjectSidebarData(locale, project);
  // Each widget hides itself when empty; with both empty there is no sidebar
  // column at all and the article keeps the full width.
  const hasSidebar = sidebar.showServices || sidebar.showProjects;

  return (
    <>
      {structuredData}

      <HeroTint color={project.heroBg} />
      {/* data-lightbox: every image in the hero, body and gallery opens full screen. */}
      <article className={styles.article} data-lightbox="">
        <MediaLightbox labels={site.projectsPage.lightbox} />
        {/* The tinted band: overline, heading, subtext and image. The header
            above reads the same --page-tint, so the colour is continuous. */}
        <div className={styles.heroBand} data-hero-band="" data-tinted={normalizeHeroBg(project.heroBg) ? "" : undefined}>
        <Container>
          {/* customHead renders here rather than in <head>: App Router builds
              the head from generateMetadata, and arbitrary markup cannot be
              injected into it. <style> and <script> are valid in body and
              behave identically; meta/link belong in the SEO fields above,
              which do reach the head. */}
          {project.customHead && (
            <div hidden dangerouslySetInnerHTML={{ __html: project.customHead }} />
          )}
          <p className={styles.meta}>
            <FadeIn as="span" whenVisible>
              {project.category} · {project.service}
            </FadeIn>
          </p>
          <h1 className={styles.title}>
            <SwiftUpText text={project.title} whenVisible />
          </h1>
          {project.summary && (
            <p className={styles.summary}>
              <SwiftUpText text={project.summary} whenVisible lineDelay={0.12} delay={0.2} />
            </p>
          )}

          {project.heroImage && (
            <div className={`${styles.heroFrame} ${revealOnLoadClass}`}>
              <ParallaxImage
                className={styles.hero}
                src={project.heroImage}
                alt={project.heroImageAlt ?? ""}
                width={project.heroImageWidth ?? undefined}
                height={project.heroImageHeight ?? undefined}
                // The hero is the LCP element, so it must not be lazy.
                priority
                // Case-study heroes are screenshots: drift without cropping.
                fit="contain"
              />
            </div>
          )}
        </Container>
        </div>

        <Container>
          <div className={hasSidebar ? styles.layout : undefined}>
            <div className={styles.main}>
              {project.content && (
                // Authored in the admin's rich-text editor, which is behind a
                // password and writes its own markup — the same trust boundary as
                // the customHead/customBody fields below.
                <ParallaxRichText
                  className={styles.body}
                  html={protectAudioInHtml(project.content)}
                  labels={{
                    pauseAnimation: site.blogPage.pauseAnimation,
                    playAnimation: site.blogPage.playAnimation,
                    embedTitle: site.blogPage.embedTitle,
                  }}
                />
              )}

              <ProjectBlocks blocks={project.blocks} />

              <p className={styles.back}>
                <Link href={`${localePrefix}/projects`}>← {label}</Link>
              </p>
            </div>
            <ProjectSidebar locale={locale} data={sidebar} />
          </div>
        </Container>
      </article>

      <ProjectCta locale={locale} />

      {project.customBody && (
        <div dangerouslySetInnerHTML={{ __html: project.customBody }} />
      )}
    </>
  );
}
