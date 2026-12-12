/**
 * Cut-out artwork per industry (transparent WebP, 1200 × 1200), shown beside the home page's
 * industry tags: the hovered tag's, or DEFAULT_INDUSTRY's. Decorative and shared by every
 * locale. Files are public/images/industries/<slug>.webp.
 *
 * Each value is the section's background while that image shows, if TINT_SECTION is on (it is
 * off: the section keeps its own colour): a light tint of the image's
 * dominant colour. Keep tints at about this lightness, so the section's muted text stays at
 * 4.5:1 or more. An industry that is not listed shows no image.
 */
const INDUSTRY_ART: Record<string, string> = {
  "architecture-interior-design": "#ffdfcb", // sunset terracotta
  automotive: "#d9eae9", // teal leather
  "civic-tech-design": "#daeae7", // grey-green
  "consumer-electronics": "#e9e6e2", // titanium
  ecommerce: "#ffddd1", // coral
  "education-edtech": "#ffe4bf", // sunny orange
  "fashion-brand-design": "#ffdbdb", // burgundy
  "finance-fintech": "#ccf0dd", // emerald
  "health-wellness-tech": "#c5f1eb", // aqua
  "hospitality-design": "#f9e2c6", // gold
  "legal-branding": "#dde5f2", // navy
  "media-entertainment-gaming": "#eedffe", // violet
  "nonprofit-branding": "#d9ebd6", // forest green
  "real-estate-design": "#ffddcf", // terracotta
  "restaurant-branding": "#ffdcd6", // red
  "technology-saas": "#d9e6ff", // blue
};

/** Flip to true to colour the section's background after the image being shown. */
export const TINT_SECTION: boolean = false;

/** Shown while no tag is hovered. */
export const DEFAULT_INDUSTRY = "restaurant-branding";

export type IndustryArt = { src: string; tint: string };

export function getIndustryArt(slug: string): IndustryArt | null {
  const tint = INDUSTRY_ART[slug];
  return tint ? { src: `/images/industries/${slug}.webp`, tint } : null;
}
