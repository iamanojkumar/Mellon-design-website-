import type { PageKey } from "@/lib/blocks";
import { getListOwner, getPageOwner } from "@/lib/content";
import { defaultLocale, getLocaleConfig } from "@/lib/locale";
import { getServicePricing } from "@/lib/pricing";

/**
 * Which locale's URL is the canonical one for a page.
 *
 * English markets inherit most copy from en-US, so /en-IE/about and
 * /en-US/about were the same page at two URLs and Google folded them together
 * itself. A page that only repeats another locale's copy now names that
 * locale's URL as canonical; buildMetadata (canonical, hreflang) and
 * app/sitemap.ts both follow these rules, so the three never disagree. The page
 * stays live for visitors. Give a locale its own file and it becomes canonical
 * again with no change here.
 */
export type CanonicalLocale = (locale: string) => string;

const own: CanonicalLocale = (locale) => locale;

export function pageCanonical(key: PageKey): CanonicalLocale {
  // The projects index lists that market's own case studies.
  if (key === "projects") return own;
  return (locale) => getPageOwner(locale, key);
}

/** A service page with prices in the market's own currency is that market's page. */
export function serviceCanonical(slug: string): CanonicalLocale {
  return (locale) => (getServicePricing(locale, slug) ? locale : getListOwner(locale, "services"));
}

export const industryCanonical: CanonicalLocale = (locale) => getListOwner(locale, "industries");

/**
 * Projects are written per market under their own slug. One that reuses the
 * default locale's slug in the same language is the same case study repeated
 * (the animation and render pieces), so the default locale's URL is canonical.
 * The same slug in another language is a translation and stands on its own.
 * A project's hand-set canonical URL still wins over this.
 */
export function projectCanonical(inDefaultLocale: boolean): CanonicalLocale {
  const language = getLocaleConfig(defaultLocale)?.language;
  return (locale) =>
    inDefaultLocale && getLocaleConfig(locale)?.language === language ? defaultLocale : locale;
}
