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
export type AppImage = { src: string; width: number; height: number; alt: string };
/** A walkthrough on YouTube, shown as a poster until the visitor presses play. */
export type AppYouTube = {
  id: string;
  title: string;
  description: string;
  /** ISO date the video was published on YouTube (for VideoObject JSON-LD). */
  uploadDate: string;
  /** ISO 8601 duration, e.g. PT5M32S. */
  duration: string;
  poster: AppImage;
};

export type AppEntry = {
  slug: string;
  name: string;
  applicationCategory: string;
  /** Static editor in public/apps/{slug}/, framed at /{locale}/apps/{slug}/editor. */
  editorSrc?: string;
  appMetaTitle?: string;
  frameTitle?: string;
  /** The app runs on its own site: "Try" links here and there is no /editor page. */
  externalUrl?: string;
  meta: {
    title: string;
    description: string;
    ogImage: string;
    ogImageWidth: number;
    ogImageHeight: number;
    ogImageAlt: string;
  };
  /** A card shows a loop video, or a still image. */
  card: { summary: string; video?: AppVideo & { alt: string }; image?: AppImage };
  hero: {
    eyebrow: string;
    headline: string;
    intro: string;
    tryLabel: string;
    marquee?: { label: string; note: string; items: (AppVideo & { alt: string })[] };
    youtube?: AppYouTube;
  };
  steps: { eyebrow: string; headline: string; body: string; steps: { title: string; body: string }[] };
  features: { heading: string; items: { title: string; body: string }[] };
  editor: { heading: string; body: string; image: string; width: number; height: number; alt: string };
  gallery?: { heading: string; intro: string; items: AppGalleryItem[] };
  sections: { heading: string; body: string }[];
  faq: { heading: string; items: { q: string; a: string }[] };
  closing: { headline: string; body: string };
};
export type AppsHubCopy = typeof data.hub;

export const appsHub: AppsHubCopy = data.hub;
export const apps: AppEntry[] = data.apps as AppEntry[];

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

/** Every locale × app that has its own editor page (apps on their own site have none). */
export function editorAppParams(): { locale: string; slug: string }[] {
  return appParams().filter(({ slug }) => Boolean(getApp(slug)?.editorSrc));
}

/** Where "Try" goes, within a locale: the app's own site, or its full-screen editor. */
export function appTryHref(app: AppEntry, locale: string): string {
  return app.externalUrl ?? `/${locale}${appEditorPath(app.slug)}`;
}

/** The canonical locale for every apps page (the copy is shared, so one URL is indexed). */
export const APPS_CANONICAL_LOCALE = defaultLocale;
