import { getIndustries, getPage, getServices } from "@/lib/content";
import type { Block } from "@/lib/blocks";
import { defaultLocale, enabledLocales, isEnabledLocale } from "@/lib/locale";

export type MegaGroup = {
  label: string;
  items: { name: string; href: string; tagline?: string }[];
};

/** Mega-menu content keyed by the nav item's href (e.g. "/services"). */
export type MegaMenus = Record<string, MegaGroup[]>;

function groupBy(
  locale: string,
  base: string,
  categories: { id: string; label: string }[] | undefined,
  items: { slug: string; name: string; category?: string; tagline?: string }[],
  withTagline = false,
): MegaGroup[] {
  if (!categories) return [];
  return categories
    .map((category) => ({
      label: category.label,
      items: items
        .filter((item) => item.category === category.id)
        .map((item) => ({ name: item.name, href: `/${locale}${base}/${item.slug}`,
          ...(withTagline ? { tagline: item.tagline } : {}),
        })),
    }))
    .filter((group) => group.items.length > 0);
}

/** Categories come from the same index-page blocks that group the cards, so menu and pages never disagree. */
export function getMegaMenus(locale: string): MegaMenus {
  const serviceCards = getPage(locale, "services").blocks.find(
    (block): block is Extract<Block, { type: "serviceCards" }> => block.type === "serviceCards",
  );
  const industryCards = getPage(locale, "industries").blocks.find(
    (block): block is Extract<Block, { type: "industryCards" }> => block.type === "industryCards",
  );
  const menus: MegaMenus = {};
  const services = groupBy(locale, "/services", serviceCards?.categories, getServices(locale), true);
  const industries = groupBy(locale, "/industries", industryCards?.categories, getIndustries(locale));
  if (services.length > 0) menus["/services"] = services;
  if (industries.length > 0) menus["/industries"] = industries;
  return menus;
}

export type LanguageGroup = {
  label: string;
  /** Country in the locale's own language ("Deutschland"), so people recognise theirs; `market` picks the flag. */
  items: { code: string; market: string; country: string }[];
};

/** Columns of the language menu: UN region codes, which Intl names in every language. */
const REGIONS: { codes: string[]; markets: string[] }[] = [
  { codes: ["019"], markets: ["US", "CA", "MX"] },
  { codes: ["150"], markets: ["GB", "IE", "DE", "AT", "CH", "ES", "FR", "NL"] },
  { codes: ["142", "009"], markets: ["IN", "AE", "SG", "CN", "JP", "AU"] },
];

/**
 * The header's language menu, grouped like the other mega-menus. Built on the
 * server and passed down, because Node and browsers can word region names
 * differently. A market missing from REGIONS lands in a last "world" column.
 */
export function getLanguageMenu(locale: string): LanguageGroup[] {
  // The layout also renders for URLs whose first segment is no locale (/.well-known/…), on
  // their way to a 404; Intl throws on those.
  const intlLocale = isEnabledLocale(locale) ? locale : defaultLocale;
  const names = new Intl.DisplayNames([intlLocale], { type: "region" });
  const list = new Intl.ListFormat(intlLocale, { type: "conjunction" });
  const listed = REGIONS.flatMap((region) => region.markets);
  const rest = enabledLocales.map((item) => item.market).filter((market) => !listed.includes(market));
  return [...REGIONS, { codes: ["001"], markets: rest }]
    .map(({ codes, markets }) => ({
      label: list.format(codes.map((code) => names.of(code) ?? code)),
      items: enabledLocales
        .filter((item) => markets.includes(item.market))
        .map((item) => ({
          code: item.code,
          market: item.market,
          // Labels read "Deutsch (Deutschland)".
          country: /\((.+)\)$/.exec(item.label)?.[1] ?? item.country,
        })),
    }))
    .filter((group) => group.items.length > 0);
}
