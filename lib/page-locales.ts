/**
 * Meta tag listing the locales a page exists in, when that is not all of them
 * (written by lib/seo.ts). The language switcher reads it so it never links to
 * a 404. It is not hreflang, which leaves out pages that exist but are not
 * canonical. In its own file so the client bundle does not pull in lib/seo.ts.
 */
export const PAGE_LOCALES_META = "mellon:locales";
