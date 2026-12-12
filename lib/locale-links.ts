import { PAGE_LOCALES_META } from "@/lib/page-locales";

/** The locales the current page exists in, or null when it exists in all of them. Browser only. */
export function readPageLocales(): string[] | null {
  const content = document.querySelector<HTMLMetaElement>(`meta[name="${PAGE_LOCALES_META}"]`)?.content;
  return content ? content.split(",") : null;
}

/**
 * The current page in another locale. A project, article or service can be
 * missing in another market: that links to the page above it there
 * (/projects/x becomes /projects) rather than to a 404.
 */
export function localeHref(
  code: string,
  { locale, pathname, pageLocales }: { locale: string; pathname: string; pageLocales: string[] | null },
): string {
  const suffix = pathname.startsWith(`/${locale}`) ? pathname.slice(`/${locale}`.length) : "";
  const parent = suffix.replace(/\/[^/]*\/?$/, "");
  return `/${code}${!pageLocales || pageLocales.includes(code) ? suffix : parent}`;
}
