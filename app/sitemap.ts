import type { MetadataRoute } from "next";
import { getIndustries, getServices } from "@/lib/content";
import { getPublishedCompanyPages } from "@/lib/company-pages";
import { getLandingPageLocales, landingPages } from "@/lib/landing-pages";
import { getPublishedProjects } from "@/lib/projects";
import { getPublishedPosts } from "@/lib/posts";
import { getPublishedLandingPages } from "@/lib/landing-db";
import { defaultLocale, enabledLocales } from "@/lib/locale";
import { getSiteUrl } from "@/lib/env";
import { APPS_CANONICAL_LOCALE, apps } from "@/lib/apps";
import contentDates from "@/content/lastmod.json";
import {
  industryCanonical,
  pageCanonical,
  projectCanonical,
  serviceCanonical,
  type CanonicalLocale,
} from "@/lib/canonical";
import type { PageKey } from "@/lib/blocks";

/**
 * When each repo-content page last changed, kept by scripts/content-dates.mjs
 * (runs before dev and build). Never `new Date()`: a lastmod that is always
 * "now" teaches Google to ignore it. A page with no known date gets no lastmod.
 */
const dates: Record<string, { modified: string } | undefined> = contentDates;

/** `lastModified` for the latest of these content keys and dates, or nothing. */
function lastmod(...sources: (string | Date | undefined)[]): { lastModified?: Date } {
  let latest: Date | undefined;
  for (const source of sources) {
    const iso = typeof source === "string" ? dates[source]?.modified : source;
    const date = iso ? new Date(iso) : undefined;
    if (date && !Number.isNaN(date.getTime()) && (!latest || date > latest)) latest = date;
  }
  return latest ? { lastModified: latest } : {};
}

/**
 * Project URLs come from Supabase, so this file is no longer purely a function
 * of the repo. Same safety net as the projects routes: publishing purges the
 * tagged fetch, and this bounds how long a build-cached result can keep a new
 * case study out of the sitemap.
 */
export const revalidate = 300;

/** Enabled locales whose own list (services or industries) contains `slug`. */
function localesWith(list: (locale: string) => { slug: string }[], slug: string): string[] {
  return enabledLocales.filter((l) => list(l.code).some((item) => item.slug === slug)).map((l) => l.code);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [];
  const adminLandingPages = await getPublishedLandingPages().catch((error) => {
    // Losing these entries for one build beats failing the whole sitemap.
    console.error("[sitemap] could not read admin landing pages", error);
    return [];
  });

  // Only canonical URLs are listed: a market page that repeats another locale's
  // copy (lib/canonical.ts) is live but left out here and in the alternates.
  const defaultSlugs = new Set(
    (await getPublishedProjects(defaultLocale)).filter((p) => !p.noindex).map((p) => p.slug),
  );

  for (const locale of enabledLocales) {
    const localePrefix = `/${locale.code}`;
    const projects = await getPublishedProjects(locale.code);
    const newestProject = projects.reduce<Date | undefined>((newest, project) => {
      const date = new Date(project.updatedAt);
      return !newest || date > newest ? date : newest;
    }, undefined);
    // Each core page with the content its date follows. The projects index
    // also moves when a case study is published or edited.
    const staticPaths: [string, PageKey, ...(string | Date | undefined)[]][] = [
      ["", "home", `page:${locale.code}:home`],
      ["/services", "services", `index:${locale.code}:services`],
      ["/industries", "industries", `index:${locale.code}:industries`],
      ["/projects", "projects", `page:${locale.code}:projects`, newestProject],
      ["/about", "about", `page:${locale.code}:about`],
      ["/contact", "contact", `page:${locale.code}:contact`],
      ["/privacy", "privacy", `page:${locale.code}:privacy`],
    ];
    // `codes` limits the alternates to locales that actually have the page: services
    // and industries are separate lists in de/es/fr/nl, so a service added to the
    // English list must not advertise a URL that 404s there.
    const alternatesFor = (path: string, canonical: CanonicalLocale, codes?: string[]) => {
      const alts = enabledLocales.filter(
        (alt) => (!codes || codes.includes(alt.code)) && canonical(alt.code) === alt.code,
      );
      return {
        languages: {
          ...Object.fromEntries(alts.map((alt) => [alt.code, `${siteUrl}/${alt.code}${path}`])),
          ...(alts.some((alt) => alt.code === defaultLocale)
            ? { "x-default": `${siteUrl}/${defaultLocale}${path}` }
            : {}),
        },
      };
    };
    for (const [path, key, ...sources] of staticPaths) {
      const canonical = pageCanonical(key);
      if (canonical(locale.code) !== locale.code) continue;
      entries.push({
        url: `${siteUrl}${localePrefix}${path}`,
        ...lastmod(...sources),
        alternates: alternatesFor(path, canonical),
      });
    }

    for (const service of getServices(locale.code)) {
      const canonical = serviceCanonical(service.slug);
      if (canonical(locale.code) !== locale.code) continue;
      entries.push({
        url: `${siteUrl}${localePrefix}/services/${service.slug}`,
        ...lastmod(`service:${locale.code}:${service.slug}`),
        alternates: alternatesFor(
          `/services/${service.slug}`,
          canonical,
          localesWith(getServices, service.slug),
        ),
      });
    }

    for (const industry of getIndustries(locale.code)) {
      if (industryCanonical(locale.code) !== locale.code) continue;
      entries.push({
        url: `${siteUrl}${localePrefix}/industries/${industry.slug}`,
        ...lastmod(`industry:${locale.code}:${industry.slug}`),
        alternates: alternatesFor(
          `/industries/${industry.slug}`,
          industryCanonical,
          localesWith(getIndustries, industry.slug),
        ),
      });
    }

    // Published company pages (/about/...) list only the locales they exist in.
    for (const page of getPublishedCompanyPages(locale.code)) {
      const path = `/about/${page.slug}`;
      const canonical = pageCanonical(page.key);
      if (canonical(locale.code) !== locale.code) continue;
      entries.push({
        url: `${siteUrl}${localePrefix}${path}`,
        ...lastmod(`page:${locale.code}:about-${page.slug}`),
        alternates: alternatesFor(path, canonical, page.locales),
      });
    }

    // Landing pages exist only in the locales they list, so hreflang covers
    // just those. Non-indexable ones stay out of the sitemap entirely.
    for (const page of landingPages) {
      const pageLocales = getLandingPageLocales(page);
      if (!page.indexable || !pageLocales.includes(locale.code)) continue;
      const path = `/${page.slug}`;
      entries.push({
        url: `${siteUrl}${localePrefix}${path}`,
        ...lastmod(`landing:${page.slug}`),
        alternates: {
          languages: {
            ...Object.fromEntries(
              pageLocales.map((code) => [code, `${siteUrl}/${code}${path}`]),
            ),
            ...(pageLocales.includes(defaultLocale)
              ? { "x-default": `${siteUrl}/${defaultLocale}${path}` }
              : {}),
          },
        },
      });
    }

    // Landing pages created in the admin: same rules as the code-defined ones
    // above (only their own locales in hreflang, noindex ones left out).
    for (const page of adminLandingPages) {
      if (!page.indexable || !page.locales.includes(locale.code)) continue;
      const path = `/${page.slug}`;
      entries.push({
        url: `${siteUrl}${localePrefix}${path}`,
        lastModified: new Date(page.updatedAt),
        alternates: {
          languages: {
            ...Object.fromEntries(page.locales.map((code) => [code, `${siteUrl}/${code}${path}`])),
            ...(page.locales.includes(defaultLocale)
              ? { "x-default": `${siteUrl}/${defaultLocale}${path}` }
              : {}),
          },
        },
      });
    }

    // Case studies are per-locale rows with no cross-locale counterpart, so
    // unlike the pages above they carry no hreflang alternates: the same slug
    // in another locale is usually different work, or nothing at all.
    // A noindex project is live but deliberately kept out of search.
    for (const project of projects) {
      if (project.noindex) continue;
      const canonicalCode = projectCanonical(defaultSlugs.has(project.slug))(locale.code);
      const url = `${siteUrl}${localePrefix}/projects/${project.slug}`;
      if (project.canonicalUrl ? project.canonicalUrl !== url : canonicalCode !== locale.code) continue;
      entries.push({
        url,
        lastModified: new Date(project.updatedAt),
      });
    }

    // Blog posts are per-locale writing, so like projects they carry no
    // hreflang alternates. The index is listed only once the locale has a post.
    const posts = await getPublishedPosts(locale.code);
    if (posts.length > 0) {
      entries.push({ url: `${siteUrl}${localePrefix}/blog`, lastModified: new Date(posts[0].updatedAt) });
    }
    for (const post of posts) {
      if (post.noindex) continue;
      entries.push({
        url: `${siteUrl}${localePrefix}/blog/${post.slug}`,
        lastModified: new Date(post.updatedAt),
      });
    }
  }

  // Apps: shared English copy served in every locale, but only the canonical
  // locale's URLs are listed (the others declare it canonical). The full-screen
  // editors (/editor) are noindex and left out. See lib/apps.ts.
  entries.push({ url: `${siteUrl}/${APPS_CANONICAL_LOCALE}/apps`, ...lastmod("apps") });
  for (const app of apps) {
    entries.push({ url: `${siteUrl}/${APPS_CANONICAL_LOCALE}/apps/${app.slug}`, ...lastmod(`app:${app.slug}`) });
  }

  return entries;
}
