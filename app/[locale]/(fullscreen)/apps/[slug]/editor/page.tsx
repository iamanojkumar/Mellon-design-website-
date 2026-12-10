import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppFrame } from "@/components/apps/AppFrame";
import { APPS_CANONICAL_LOCALE, appEditorPath, editorAppParams, getApp } from "@/lib/apps";
import { getSiteUrl } from "@/lib/env";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

// Only apps with their own editor files; an app on its own site has no editor page.
export function generateStaticParams() {
  return editorAppParams();
}

type PageParams = { locale: string; slug: string };

export async function generateMetadata({ params }: { params: Promise<PageParams> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const app = getApp(slug);
  if (!app?.editorSrc) return {};
  return buildMetadata({
    locale,
    path: appEditorPath(slug),
    title: app.appMetaTitle ?? app.name,
    description: app.meta.description,
    ogImage: app.meta.ogImage,
    ogImageWidth: app.meta.ogImageWidth,
    ogImageHeight: app.meta.ogImageHeight,
    ogImageAlt: app.meta.ogImageAlt,
    // The tool itself has almost no text; the details page is the one to rank.
    noindex: true,
    canonicalLocale: () => APPS_CANONICAL_LOCALE,
  });
}

export default async function AppFullscreenPage({ params }: { params: Promise<PageParams> }) {
  const { locale, slug } = await params;
  const app = getApp(slug);
  if (!app?.editorSrc) notFound();

  return (
    <>
      <h1 className="visually-hidden">{app.name}</h1>
      <AppFrame src={app.editorSrc} title={app.frameTitle ?? app.name} locale={locale} />
    </>
  );
}
