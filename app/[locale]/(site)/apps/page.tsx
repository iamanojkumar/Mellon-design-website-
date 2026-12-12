import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/blocks/PageHero";
import { Container } from "@/components/ui/Container";
import { PhotoFrame } from "@/components/motion/PhotoFrame";
import { RevealGroup } from "@/components/motion/RevealGroup";
import { SwiftUpText } from "@/components/motion/SwiftUpText";
import { LoopVideo } from "@/components/apps/LoopVideo";
import { JsonLd } from "@/components/seo/JsonLd";
import { APPS_CANONICAL_LOCALE, apps, appsHub } from "@/lib/apps";
import { getSiteContent } from "@/lib/content";
import { getSiteUrl } from "@/lib/env";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import styles from "@/components/apps/Apps.module.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildMetadata({
    locale,
    path: "/apps",
    title: appsHub.metaTitle,
    description: appsHub.metaDescription,
    // Shared English copy in every locale: one indexed URL (see lib/apps.ts).
    canonicalLocale: () => APPS_CANONICAL_LOCALE,
  });
}

export default async function AppsIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const site = getSiteContent(locale);
  const siteUrl = getSiteUrl();
  const localePrefix = `/${locale}`;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(siteUrl, [
          { name: site.common.home, path: localePrefix },
          { name: appsHub.breadcrumb, path: `${localePrefix}/apps` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: appsHub.metaTitle,
          description: appsHub.metaDescription,
          url: `${siteUrl}/${APPS_CANONICAL_LOCALE}/apps`,
          hasPart: apps.map((app) => ({
            "@type": "WebApplication",
            name: app.name,
            url: `${siteUrl}/${APPS_CANONICAL_LOCALE}/apps/${app.slug}`,
          })),
        }}
      />

      <PageHero
        block={{ type: "pageHero", eyebrow: appsHub.eyebrow, headline: appsHub.headline, subhead: appsHub.subhead }}
        locale={locale}
      />

      <section className={styles.section} aria-labelledby="apps-list">
        <Container>
          <h2 id="apps-list" className={styles.sectionHeading}>
            <SwiftUpText text={appsHub.listHeading} whenVisible />
          </h2>
          <RevealGroup as="ul" className={styles.grid}>
            {apps.map((app) => (
              <li key={app.slug} className={styles.card}>
                {app.card.video ? (
                  <LoopVideo
                    {...app.card.video}
                    alt={app.card.video.alt}
                    pauseLabel={site.blogPage.pauseAnimation}
                    playLabel={site.blogPage.playAnimation}
                    className={styles.cardMedia}
                  />
                ) : app.card.image ? (
                  <PhotoFrame as="div">
                    <Image
                      src={app.card.image.src}
                      alt={app.card.image.alt}
                      width={app.card.image.width}
                      height={app.card.image.height}
                      sizes="(min-width: 900px) 33vw, 100vw"
                      className={`${styles.cardMedia} ${styles.cardImage}`}
                    />
                  </PhotoFrame>
                ) : null}
                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>
                    {/* Stretched over the whole card (::after); the pause button sits above it. */}
                    <Link href={`${localePrefix}/apps/${app.slug}`} className={styles.cardLink}>
                      {app.name}
                    </Link>
                  </h3>
                  <p className={styles.cardSummary}>{app.card.summary}</p>
                  <span className={styles.cardAction} aria-hidden="true">
                    {appsHub.viewLabel} →
                  </span>
                </div>
              </li>
            ))}
          </RevealGroup>
        </Container>
      </section>
    </>
  );
}
