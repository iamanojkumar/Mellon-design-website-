import type { Metadata } from "next";
import { getPage } from "@/lib/content";
import { pageCanonical } from "@/lib/canonical";
import { buildMetadata } from "@/lib/seo";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { meta } = getPage(locale, "privacy");
  return buildMetadata({
    locale,
    path: "/privacy",
    title: meta.title,
    description: meta.description,
    canonicalLocale: pageCanonical("privacy"),
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const page = getPage(locale, "privacy");

  return <BlockRenderer blocks={page.blocks} locale={locale} />;
}
