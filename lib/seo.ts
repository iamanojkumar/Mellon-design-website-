import type { Metadata } from "next";
import { defaultLocale, enabledLocales, getLocaleConfig } from "@/lib/locale";
import { getSiteUrl } from "@/lib/env";
import { getServices, getSiteContent } from "@/lib/content";
import organization from "@/content/organization.json";
import type { CanonicalLocale } from "@/lib/canonical";
import { PAGE_LOCALES_META } from "@/lib/page-locales";

type BuildMetadataArgs = {
  locale: string;
  path: string; // path within the locale, e.g. "" | "/services" | "/services/branding"
  title: string;
  description: string;
  ogImage?: string;
  /**
   * The share image's real size and description, when known (a project hero).
   * Without them the default 500x500 / "Mellon" is declared, which is wrong for
   * any other image and makes scrapers crop it or ignore the declared size.
   */
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogImageAlt?: string;
  /** "article" for editorial pieces (case studies, posts); marketing pages stay "website". */
  ogType?: "website" | "article";
  /** Editorial pieces with a real hero earn the bigger card. */
  twitterCard?: "summary" | "summary_large_image";
  /** Live but kept out of search results. */
  noindex?: boolean;
  /** Overrides the derived canonical — e.g. a project's hand-set canonical URL. */
  canonicalOverride?: string;
  /**
   * Locales this page actually exists in. Limits the hreflang / og:locale
   * alternates to those; omit for pages that exist in every enabled locale.
   */
  locales?: string[];
  /**
   * Which locale's URL is canonical for this page (lib/canonical.ts). Locales
   * that only repeat another's copy point there and drop out of hreflang.
   * Omit when every locale's version is its own page.
   */
  canonicalLocale?: CanonicalLocale;
};

// Shown whenever a page (or its locale) has no image of its own.
export const DEFAULT_OG_IMAGE = "/brand/icon_color_lightbg.png";

export function buildMetadata({
  locale,
  path,
  title,
  description,
  ogImage,
  ogImageWidth,
  ogImageHeight,
  ogImageAlt,
  ogType = "website",
  twitterCard = "summary",
  noindex = false,
  canonicalOverride,
  locales,
  canonicalLocale = (code) => code,
}: BuildMetadataArgs): Metadata {
  const siteUrl = getSiteUrl();
  const image = ogImage ?? getLocaleConfig(locale)?.ogImage ?? DEFAULT_OG_IMAGE;
  const canonicalCode = canonicalLocale(locale);
  const canonicalPath = `/${canonicalCode}${path}`;
  const canonical = canonicalOverride || `${siteUrl}${canonicalPath}`;

  const existing = locales
    ? enabledLocales.filter((alt) => locales.includes(alt.code))
    : enabledLocales;
  const alternates = existing.filter((alt) =>
    canonicalCode === locale ? canonicalLocale(alt.code) === alt.code : alt.code === canonicalCode,
  );

  const languages: Record<string, string> = {};
  for (const alt of alternates) {
    languages[alt.code] = `${siteUrl}/${alt.code}${path}`;
  }
  // x-default must point at a page that exists; a market-only page with no
  // default-locale version simply has none.
  if (alternates.some((alt) => alt.code === defaultLocale)) {
    languages["x-default"] = `${siteUrl}/${defaultLocale}${path}`;
  }

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    ...(existing.length < enabledLocales.length
      ? { other: { [PAGE_LOCALES_META]: existing.map((alt) => alt.code).join(",") } }
      : {}),
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Mellon",
      images: [
        {
          url: image,
          width: ogImageWidth ?? 500,
          height: ogImageHeight ?? 500,
          alt: ogImageAlt || "Mellon",
        },
      ],
      locale: locale.replace("-", "_"),
      alternateLocale: alternates
        .filter((alt) => alt.code !== locale)
        .map((alt) => alt.code.replace("-", "_")),
      type: ogType,
    },
    twitter: {
      card: twitterCard,
      title,
      description,
      images: [image],
    },
  };
}

/**
 * Which Open Graph type a piece of structured data implies. Article and
 * BlogPosting are editorial; CreativeWork covers everything else we publish.
 */
export function ogTypeForSchema(schemaType: string): "website" | "article" {
  return schemaType === "Article" || schemaType === "BlogPosting" ? "article" : "website";
}

/**
 * Organization + ProfessionalService structured data (home page of each
 * locale). Facts live in content/organization.json (shared) and the org block
 * of content/<locale>/site.json (localised description/slogan, social links).
 * No street address or coordinates are published on purpose.
 */
export function organizationJsonLd(siteUrl: string, locale: string) {
  const { org } = getSiteContent(locale);
  const brandName = org.legalName.replace(/\s+Pvt Ltd$/i, "");
  const home = `${siteUrl}/${locale}`;
  const orgId = `${siteUrl}/#organization`;
  const logo = `${siteUrl}/brand/logo_color_light_transparentbg.png`;
  const image = `${siteUrl}${DEFAULT_OG_IMAGE}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: brandName,
        alternateName: organization.alternateName,
        legalName: org.legalName,
        url: siteUrl,
        logo: { "@type": "ImageObject", "@id": `${siteUrl}/#logo`, url: logo, contentUrl: logo },
        image,
        description: org.description,
        email: org.email,
        telephone: organization.telephone,
        foundingDate: organization.foundingDate,
        sameAs: [...Object.values(org.social), ...organization.moreProfiles],
        knowsAbout: organization.knowsAbout,
        areaServed: organization.areaServed.map((area) => ({ "@type": area.type, name: area.name })),
        contactPoint: organization.contactPoints.map((point) => ({
          "@type": "ContactPoint",
          ...point,
          email: org.email,
        })),
        numberOfEmployees: {
          "@type": "QuantitativeValue",
          minValue: organization.employees.min,
          maxValue: organization.employees.max,
        },
        slogan: org.slogan,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Design Services",
          itemListElement: getServices(locale).map((service) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: service.name, description: service.tagline },
          })),
        },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#localbusiness`,
        name: brandName,
        url: home,
        image,
        description: org.description,
        telephone: organization.telephone,
        priceRange: organization.priceRange,
        address: { "@type": "PostalAddress", ...organization.address },
        areaServed: { "@type": "Place", name: "Worldwide" },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: organization.openingHours.days,
            opens: organization.openingHours.opens,
            closes: organization.openingHours.closes,
          },
        ],
        parentOrganization: { "@id": orgId },
        mainEntityOfPage: { "@id": home },
      },
    ],
  };
}

export function breadcrumbJsonLd(
  siteUrl: string,
  items: { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}

export function serviceJsonLd(
  siteUrl: string,
  service: { name: string; summary: string },
  path: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.summary,
    url: `${siteUrl}${path}`,
    provider: {
      "@type": "Organization",
      name: "Mellon",
      url: siteUrl,
    },
  };
}
