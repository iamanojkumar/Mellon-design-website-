import data from "@/content/apps.json";
import { defaultLocale, enabledLocaleCodes } from "@/lib/locale";

/**
 * Mellon Apps: small browser apps at /{locale}/apps.
 *
 * - /{locale}/apps              index of app cards        (site header and footer)
 * - /{locale}/apps/{slug}       the app's details page    (site header and footer)
 * - /{locale}/apps/{slug}/editor  the app itself, full screen, no site chrome
 *
 * The pages exist in every enabled locale so visitors keep their own site
 * chrome, but the copy is English and shared (content/apps.json, not per
 * locale). To keep that from being duplicate content, every locale's version
 * declares the default locale's URL canonical, only that URL is in the sitemap,
 * and the full-screen app page is noindex. An app's editor is static files in
 * public/apps/{slug}/, framed by components/apps/AppFrame.tsx.
 */

export type AppVideo = { src: string; poster: string; width: number; height: number; alt?: string };
export type AppGalleryItem = AppVideo & { caption: string; alt: string };
export type AppEntry = (typeof data.apps)[number];
export type AppsHubCopy = typeof data.hub;

export const appsHub: AppsHubCopy = data.hub;
export const apps: AppEntry[] = data.apps;

export function getApp(slug: string): AppEntry | undefined {
  return apps.find((app) => app.slug === slug);
}

/**
 * Path (within a locale) of an app's full-screen editor. "editor" says what
 * the page is; it is noindex, so the indexed URL is the details page.
 */
export function appEditorPath(slug: string): string {
  return `/apps/${slug}/editor`;
}

/** Every locale × app pair, for generateStaticParams. */
export function appParams(): { locale: string; slug: string }[] {
  return enabledLocaleCodes.flatMap((locale) => apps.map((app) => ({ locale, slug: app.slug })));
}

/** The canonical locale for every apps page (the copy is shared, so one URL is indexed). */
export const APPS_CANONICAL_LOCALE = defaultLocale;
