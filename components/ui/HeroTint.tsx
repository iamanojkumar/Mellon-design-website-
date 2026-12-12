import { normalizeHeroBg } from "@/lib/hero-tint";

/**
 * Publishes a page's hero tint on :root as `--page-tint`, the hero band's own
 * background (see `.heroBand` in the project and blog page styles). The header
 * is translucent and floats over the band, so it picks the colour up by itself.
 *
 * Renders nothing for a transparent hero. The value is re-validated as #rrggbb
 * because it is written into a style tag.
 */
export function HeroTint({ color }: { color: string | null | undefined }) {
  const tint = normalizeHeroBg(color);
  if (!tint) return null;
  return <style>{`:root{--page-tint:${tint}}`}</style>;
}
