import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Process } from "@/components/blocks/Process";
import { ClosingCta } from "@/components/blocks/ClosingCta";
import { Cta } from "@/components/cta/Cta";
import { Container } from "@/components/ui/Container";
import { FadeIn } from "@/components/motion/HeroSequence";
import { PhotoFrame } from "@/components/motion/PhotoFrame";
import { RevealGroup } from "@/components/motion/RevealGroup";
import { SwiftUpText } from "@/components/motion/SwiftUpText";
import { LoopVideo } from "@/components/apps/LoopVideo";
import { VideoMarquee } from "@/components/apps/VideoMarquee";
import { YouTubeFacade } from "@/components/apps/YouTubeFacade";
import { JsonLd } from "@/components/seo/JsonLd";
import { APPS_CANONICAL_LOCALE, appEditorPath, appParams, appTryHref, appsHub, getApp } from "@/lib/apps";
import { getSiteContent } from "@/lib/content";
import { getSiteUrl } from "@/lib/env";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import styles from "@/components/apps/Apps.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return appParams();
}

type PageParams = { locale: string; slug: string };

export async function generateMetadata({ params }: { params: Promise<PageParams> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const app = getApp(slug);
  if (!app) return {};
  return buildMetadata({
    locale,
    path: `/apps/${slug}`,
    title: app.meta.title,
    description: app.meta.description,
    ogImage: app.meta.ogImage,
    ogImageWidth: app.meta.ogImageWidth,
    ogImageHeight: app.meta.ogImageHeight,
    ogImageAlt: app.meta.ogImageAlt,
    twitterCard: "summary_large_image",
    // Shared English copy in every locale: one indexed URL (see lib/apps.ts).
    canonicalLocale: () => APPS_CANONICAL_LOCALE,
  });
}

export default async function AppDetailsPage({ params }: { params: Promise<PageParams> }) {
  const { locale, slug } = await params;
  const app = getApp(slug);
  if (!app) notFound();

  const site = getSiteContent(locale);
  const siteUrl = getSiteUrl();
  const localePrefix = `/${locale}`;
  const canonical = `${siteUrl}/${APPS_CANONICAL_LOCALE}/apps/${slug}`;
  const appHref = appTryHref(app, locale);
  const video = app.hero.youtube;
  const loopLabels = { pauseLabel: site.blogPage.pauseAnimation, playLabel: site.blogPage.playAnimation };

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(siteUrl, [
          { name: site.common.home, path: localePrefix },
          { name: appsHub.breadcrumb, path: `${localePrefix}/apps` },
          { name: app.name, path: `${localePrefix}/apps/${slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: app.name,
          description: app.meta.description,
          url: canonical,
          image: `${siteUrl}${app.meta.ogImage}`,
          applicationCategory: app.applicationCategory,
          operatingSystem: "Any (runs in a web browser)",
          browserRequirements: "Requires JavaScript and a recent web browser.",
          creator: { "@type": "Organization", name: site.org.legalName, url: siteUrl },
          ...(app.externalUrl ? { installUrl: app.externalUrl } : {}),
        }}
      />
      {video && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "VideoObject",
            name: video.title,
            description: video.description,
            thumbnailUrl: video.poster.src,
            uploadDate: video.uploadDate,
            duration: video.duration,
            embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
            contentUrl: `https://www.youtube.com/watch?v=${video.id}`,
          }}
        />
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: app.faq.items.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />

      <section className={styles.hero}>
        <Container className={styles.heroGrid}>
          <div>
            <FadeIn as="span" whenVisible className={styles.eyebrow}>
              {app.hero.eyebrow}
            </FadeIn>
            <h1 className={styles.headline}>
              <SwiftUpText text={app.hero.headline} whenVisible />
            </h1>
          </div>
          <div>
            <p className={styles.intro}>
              <SwiftUpText text={app.hero.intro} whenVisible lineDelay={0.12} delay={0.2} />
            </p>
            <FadeIn as="span" whenVisible delay={0.5} className={styles.heroCta}>
              <Cta label={app.hero.tryLabel} href={appHref} variant="primary" context="landing" />
            </FadeIn>
          </div>
        </Container>
        {video && (
          <Container>
            <FadeIn whenVisible delay={0.3} className={styles.heroMarquee}>
              <YouTubeFacade video={video} playLabel={site.projectsPage.gallery.play} />
            </FadeIn>
          </Container>
        )}
        {app.hero.marquee && (
          <>
            {/* Full-bleed marquee of sample loops; only the tile at the middle of the screen plays. */}
            <FadeIn whenVisible delay={0.3} className={styles.heroMarquee}>
              <VideoMarquee
                videos={app.hero.marquee.items}
                labels={{
                  region: app.hero.marquee.label,
                  pause: site.projectsPage.gallery.pause,
                  play: site.projectsPage.gallery.play,
                }}
              />
            </FadeIn>
            <Container>
              <p className={styles.note}>{app.hero.marquee.note}</p>
            </Container>
          </>
        )}
      </section>

      <Process block={{ type: "process", ...app.steps }} />

      <section className={styles.section} aria-labelledby="features">
        <Container>
          <h2 id="features" className={styles.sectionHeading}>
            <SwiftUpText text={app.features.heading} whenVisible />
          </h2>
          <RevealGroup as="ul" className={styles.features}>
            {app.features.items.map((item) => (
              <li key={item.title} className={styles.feature}>
                <h3 className={styles.featureTitle}>{item.title}</h3>
                <p className={styles.featureBody}>{item.body}</p>
              </li>
            ))}
          </RevealGroup>
        </Container>
      </section>

      <section className={`${styles.section} ${styles.tinted}`} aria-labelledby="editor">
        <Container className={styles.split}>
          <div>
            <h2 id="editor" className={styles.sectionHeading}>
              <SwiftUpText text={app.editor.heading} whenVisible />
            </h2>
            <p className={styles.sectionBody}>
              <SwiftUpText text={app.editor.body} whenVisible lineDelay={0.12} delay={0.2} />
            </p>
          </div>
          <FadeIn whenVisible delay={0.2}>
            <PhotoFrame as="div">
              <Image
                src={app.editor.image}
                alt={app.editor.alt}
                width={app.editor.width}
                height={app.editor.height}
                sizes="(min-width: 900px) 55vw, 100vw"
                className={styles.editorImage}
              />
            </PhotoFrame>
          </FadeIn>
        </Container>
      </section>

      {app.gallery && (
      <section className={styles.section} aria-labelledby="gallery">
        <Container>
          <h2 id="gallery" className={styles.sectionHeading}>
            <SwiftUpText text={app.gallery.heading} whenVisible />
          </h2>
          <p className={styles.sectionBody}>
            <SwiftUpText text={app.gallery.intro} whenVisible lineDelay={0.12} delay={0.2} />
          </p>
          <RevealGroup as="ul" className={styles.gallery}>
            {app.gallery.items.map((item) => (
              // Grow by aspect ratio so all three formats share one height.
              <li key={item.src} style={{ flexGrow: item.width / item.height }}>
                <figure className={styles.galleryItem}>
                  <LoopVideo {...item} {...loopLabels} />
                  <figcaption className={styles.caption}>{item.caption}</figcaption>
                </figure>
              </li>
            ))}
          </RevealGroup>
        </Container>
      </section>
      )}

      <section className={`${styles.section} ${styles.tinted}`}>
        <Container className={styles.twoCol}>
          {app.sections.map((section) => (
            <div key={section.heading}>
              <h2 className={styles.sectionHeading}>
                <SwiftUpText text={section.heading} whenVisible />
              </h2>
              <p className={styles.sectionBody}>
                <SwiftUpText text={section.body} whenVisible lineDelay={0.12} delay={0.2} />
              </p>
            </div>
          ))}
        </Container>
      </section>

      <section className={styles.section} aria-labelledby="faq">
        <Container>
          <h2 id="faq" className={styles.sectionHeading}>
            <SwiftUpText text={app.faq.heading} whenVisible />
          </h2>
          <RevealGroup className={styles.faq}>
            {app.faq.items.map((item) => (
              <details key={item.q} className={styles.faqItem}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </RevealGroup>
        </Container>
      </section>

      <ClosingCta
        block={{
          type: "closingCta",
          headline: app.closing.headline,
          body: app.closing.body,
          // ClosingCta adds the locale prefix to a path; an app's own site is a full URL.
          cta: { label: app.hero.tryLabel, href: app.externalUrl ?? appEditorPath(slug) },
        }}
        locale={locale}
      />
    </>
  );
}
