/**
 * Content registry — one entry per locale that has its own content files.
 * A locale only lists what it overrides; everything else is inherited through
 * its `fallback` chain (see content/locales.json and lib/content.ts).
 *
 * Add a locale: create content/<locale>/ files, import them here, then set
 * "enabled": true in content/locales.json.
 */
import type { PageDoc, PageKey } from "@/lib/blocks";

import siteEnUS from "@/content/en-US/site.json";
import servicesEnUS from "@/content/en-US/services.json";
import industriesEnUS from "@/content/en-US/industries.json";
import homeEnUS from "@/content/en-US/pages/home.json";
import aboutEnUS from "@/content/en-US/pages/about.json";
import servicesPageEnUS from "@/content/en-US/pages/services.json";
import industriesPageEnUS from "@/content/en-US/pages/industries.json";
import projectsPageEnUS from "@/content/en-US/pages/projects.json";
import contactEnUS from "@/content/en-US/pages/contact.json";
import privacyEnUS from "@/content/en-US/pages/privacy.json";
import aboutAiEnUS from "@/content/en-US/pages/about-ai.json";
import aboutProcessEnUS from "@/content/en-US/pages/about-process.json";
import aboutSecurityEnUS from "@/content/en-US/pages/about-security.json";
import aboutSustainabilityEnUS from "@/content/en-US/pages/about-sustainability.json";

import siteEnGB from "@/content/en-GB/site.json";
import homeEnGB from "@/content/en-GB/pages/home.json";
import aboutEnGB from "@/content/en-GB/pages/about.json";
import servicesPageEnGB from "@/content/en-GB/pages/services.json";
import contactEnGB from "@/content/en-GB/pages/contact.json";
import siteEnIN from "@/content/en-IN/site.json";
import homeEnIN from "@/content/en-IN/pages/home.json";
import aboutEnIN from "@/content/en-IN/pages/about.json";
import servicesPageEnIN from "@/content/en-IN/pages/services.json";
import contactEnIN from "@/content/en-IN/pages/contact.json";
import siteEnAU from "@/content/en-AU/site.json";
import siteEnCA from "@/content/en-CA/site.json";
import siteEnAE from "@/content/en-AE/site.json";
import siteEnSG from "@/content/en-SG/site.json";
import siteEnIE from "@/content/en-IE/site.json";

import siteNlNL from "@/content/nl-NL/site.json";
import servicesNlNL from "@/content/nl-NL/services.json";
import industriesNlNL from "@/content/nl-NL/industries.json";
import homeNlNL from "@/content/nl-NL/pages/home.json";
import aboutNlNL from "@/content/nl-NL/pages/about.json";
import servicesPageNlNL from "@/content/nl-NL/pages/services.json";
import industriesPageNlNL from "@/content/nl-NL/pages/industries.json";
import projectsPageNlNL from "@/content/nl-NL/pages/projects.json";
import contactNlNL from "@/content/nl-NL/pages/contact.json";
import privacyNlNL from "@/content/nl-NL/pages/privacy.json";
import aboutAiNlNL from "@/content/nl-NL/pages/about-ai.json";
import aboutProcessNlNL from "@/content/nl-NL/pages/about-process.json";
import aboutSecurityNlNL from "@/content/nl-NL/pages/about-security.json";
import aboutSustainabilityNlNL from "@/content/nl-NL/pages/about-sustainability.json";

import siteFrFR from "@/content/fr-FR/site.json";
import servicesFrFR from "@/content/fr-FR/services.json";
import industriesFrFR from "@/content/fr-FR/industries.json";
import homeFrFR from "@/content/fr-FR/pages/home.json";
import aboutFrFR from "@/content/fr-FR/pages/about.json";
import servicesPageFrFR from "@/content/fr-FR/pages/services.json";
import industriesPageFrFR from "@/content/fr-FR/pages/industries.json";
import projectsPageFrFR from "@/content/fr-FR/pages/projects.json";
import contactFrFR from "@/content/fr-FR/pages/contact.json";
import privacyFrFR from "@/content/fr-FR/pages/privacy.json";
import aboutAiFrFR from "@/content/fr-FR/pages/about-ai.json";
import aboutProcessFrFR from "@/content/fr-FR/pages/about-process.json";
import aboutSecurityFrFR from "@/content/fr-FR/pages/about-security.json";
import aboutSustainabilityFrFR from "@/content/fr-FR/pages/about-sustainability.json";

import siteEsES from "@/content/es-ES/site.json";
import servicesEsES from "@/content/es-ES/services.json";
import industriesEsES from "@/content/es-ES/industries.json";
import homeEsES from "@/content/es-ES/pages/home.json";
import aboutEsES from "@/content/es-ES/pages/about.json";
import servicesPageEsES from "@/content/es-ES/pages/services.json";
import industriesPageEsES from "@/content/es-ES/pages/industries.json";
import projectsPageEsES from "@/content/es-ES/pages/projects.json";
import contactEsES from "@/content/es-ES/pages/contact.json";
import privacyEsES from "@/content/es-ES/pages/privacy.json";
import aboutAiEsES from "@/content/es-ES/pages/about-ai.json";
import aboutProcessEsES from "@/content/es-ES/pages/about-process.json";
import aboutSecurityEsES from "@/content/es-ES/pages/about-security.json";
import aboutSustainabilityEsES from "@/content/es-ES/pages/about-sustainability.json";

import siteDeDE from "@/content/de-DE/site.json";
import servicesDeDE from "@/content/de-DE/services.json";
import industriesDeDE from "@/content/de-DE/industries.json";
import homeDeDE from "@/content/de-DE/pages/home.json";
import aboutDeDE from "@/content/de-DE/pages/about.json";
import servicesPageDeDE from "@/content/de-DE/pages/services.json";
import industriesPageDeDE from "@/content/de-DE/pages/industries.json";
import projectsPageDeDE from "@/content/de-DE/pages/projects.json";
import contactDeDE from "@/content/de-DE/pages/contact.json";
import privacyDeDE from "@/content/de-DE/pages/privacy.json";
import aboutAiDeDE from "@/content/de-DE/pages/about-ai.json";
import aboutProcessDeDE from "@/content/de-DE/pages/about-process.json";
import aboutSecurityDeDE from "@/content/de-DE/pages/about-security.json";
import aboutSustainabilityDeDE from "@/content/de-DE/pages/about-sustainability.json";

export type SiteContent = typeof siteEnUS;

export type DeepPartial<T> = T extends readonly unknown[]
  ? T
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

export type LocaleContent = {
  /** Objects are merged key by key over the fallback; arrays replace it. */
  site?: DeepPartial<SiteContent>;
  services?: unknown[];
  industries?: unknown[];
  /** A page doc is inherited whole, or overridden whole (own layout). */
  pages?: Partial<Record<PageKey, PageDoc>>;
};

export const contentRegistry: Record<string, LocaleContent> = {
  "en-US": {
    site: siteEnUS,
    services: servicesEnUS,
    industries: industriesEnUS,
    pages: {
      home: homeEnUS as unknown as PageDoc,
      about: aboutEnUS as unknown as PageDoc,
      services: servicesPageEnUS as unknown as PageDoc,
      industries: industriesPageEnUS as unknown as PageDoc,
      projects: projectsPageEnUS as unknown as PageDoc,
      contact: contactEnUS as unknown as PageDoc,
      privacy: privacyEnUS as unknown as PageDoc,
      "about-ai": aboutAiEnUS as unknown as PageDoc,
      "about-process": aboutProcessEnUS as unknown as PageDoc,
      "about-security": aboutSecurityEnUS as unknown as PageDoc,
      "about-sustainability": aboutSustainabilityEnUS as unknown as PageDoc,
    },
  },
  // The UK and India have their own main pages and inherit the rest from en-US.
  // Inherited pages name the en-US URL as canonical (lib/canonical.ts).
  "en-GB": {
    site: siteEnGB,
    pages: {
      home: homeEnGB as unknown as PageDoc,
      about: aboutEnGB as unknown as PageDoc,
      services: servicesPageEnGB as unknown as PageDoc,
      contact: contactEnGB as unknown as PageDoc,
    },
  },
  "en-IN": {
    site: siteEnIN,
    pages: {
      home: homeEnIN as unknown as PageDoc,
      about: aboutEnIN as unknown as PageDoc,
      services: servicesPageEnIN as unknown as PageDoc,
      contact: contactEnIN as unknown as PageDoc,
    },
  },
  // Other English markets: copy is inherited, only the budget currency is stated.
  // They inherit en-US directly, not en-GB, whose pages are written for the UK.
  "en-AU": {
    site: siteEnAU,
  },
  "en-CA": {
    site: siteEnCA,
  },
  "en-AE": {
    site: siteEnAE,
  },
  "en-SG": {
    site: siteEnSG,
  },
  "en-IE": {
    site: siteEnIE,
  },
  "de-DE": {
    site: siteDeDE,
    services: servicesDeDE,
    industries: industriesDeDE,
    pages: {
      home: homeDeDE as unknown as PageDoc,
      about: aboutDeDE as unknown as PageDoc,
      services: servicesPageDeDE as unknown as PageDoc,
      industries: industriesPageDeDE as unknown as PageDoc,
      projects: projectsPageDeDE as unknown as PageDoc,
      contact: contactDeDE as unknown as PageDoc,
      privacy: privacyDeDE as unknown as PageDoc,
      "about-ai": aboutAiDeDE as unknown as PageDoc,
      "about-process": aboutProcessDeDE as unknown as PageDoc,
      "about-security": aboutSecurityDeDE as unknown as PageDoc,
      "about-sustainability": aboutSustainabilityDeDE as unknown as PageDoc,
    },
  },
  "es-ES": {
    site: siteEsES,
    services: servicesEsES,
    industries: industriesEsES,
    pages: {
      home: homeEsES as unknown as PageDoc,
      about: aboutEsES as unknown as PageDoc,
      services: servicesPageEsES as unknown as PageDoc,
      industries: industriesPageEsES as unknown as PageDoc,
      projects: projectsPageEsES as unknown as PageDoc,
      contact: contactEsES as unknown as PageDoc,
      privacy: privacyEsES as unknown as PageDoc,
      "about-ai": aboutAiEsES as unknown as PageDoc,
      "about-process": aboutProcessEsES as unknown as PageDoc,
      "about-security": aboutSecurityEsES as unknown as PageDoc,
      "about-sustainability": aboutSustainabilityEsES as unknown as PageDoc,
    },
  },
  "fr-FR": {
    site: siteFrFR,
    services: servicesFrFR,
    industries: industriesFrFR,
    pages: {
      home: homeFrFR as unknown as PageDoc,
      about: aboutFrFR as unknown as PageDoc,
      services: servicesPageFrFR as unknown as PageDoc,
      industries: industriesPageFrFR as unknown as PageDoc,
      projects: projectsPageFrFR as unknown as PageDoc,
      contact: contactFrFR as unknown as PageDoc,
      privacy: privacyFrFR as unknown as PageDoc,
      "about-ai": aboutAiFrFR as unknown as PageDoc,
      "about-process": aboutProcessFrFR as unknown as PageDoc,
      "about-security": aboutSecurityFrFR as unknown as PageDoc,
      "about-sustainability": aboutSustainabilityFrFR as unknown as PageDoc,
    },
  },
  "nl-NL": {
    site: siteNlNL,
    services: servicesNlNL,
    industries: industriesNlNL,
    pages: {
      home: homeNlNL as unknown as PageDoc,
      about: aboutNlNL as unknown as PageDoc,
      services: servicesPageNlNL as unknown as PageDoc,
      industries: industriesPageNlNL as unknown as PageDoc,
      projects: projectsPageNlNL as unknown as PageDoc,
      contact: contactNlNL as unknown as PageDoc,
      privacy: privacyNlNL as unknown as PageDoc,
      "about-ai": aboutAiNlNL as unknown as PageDoc,
      "about-process": aboutProcessNlNL as unknown as PageDoc,
      "about-security": aboutSecurityNlNL as unknown as PageDoc,
      "about-sustainability": aboutSustainabilityNlNL as unknown as PageDoc,
    },
  },
};
