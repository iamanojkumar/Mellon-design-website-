/**
 * One photo per service, the single place to change it. Used on the home page's service
 * cards and in the hero of each service page; use `getServiceImage(slug)` wherever else a service needs its photo.
 *
 * Files live in public/images/services/ as `<service slug>-<Pexels photo id>.webp`, 2000px
 * on the long side at quality 88, made from Pexels' original (not its compressed sizes):
 * they are only the source next/image cuts the served sizes from. A new photo is a new file name, so no cache keeps serving the old
 * one. Delete the file it replaces, but keep its link: move it to the list of unused photos at
 * the bottom of this file.
 *
 * A photo we changed ourselves (`edited: true`) is `<service slug>-<Pexels photo id>-edited.webp`;
 * `source` still names the Pexels photo it was made from. Edits so far: invented shop sign
 * (e-commerce), invented app logo and a corn plant (mobile app), arcs and lines (motion), two
 * people watching the presenter (product design).
 *
 * The service page's full-width hero uses a wide version of the same photo, same file name, in
 * public/images/services/hero/ (2880 × 1620, quality 84). The text panel covers its left half, so
 * the subject sits right of the middle: cropped that way, or, for portrait photos, with the
 * background extended to the left. `tone` is the panel over it: "dark" for a dark photo, else
 * "light". A new photo needs both files.
 *
 * Shared by every locale. Beside the service's name the photo is decorative (alt=""); where
 * it stands alone, the page must supply localized alt text. All are from Pexels
 * (https://www.pexels.com/license/: free to use commercially, no credit needed).
 */
export type ServiceImageTone = "dark" | "light";

export type ServiceImage = {
  src: string;
  width: number;
  height: number;
  /** CSS object-position: what to keep in view when the photo is cropped. */
  position?: string;
  /** The wide version for the service page's hero. */
  hero: string;
  tone: ServiceImageTone;
  /** The photo's page on Pexels. */
  source: string;
};

/** Service slug → Pexels photo id, file size in px, what to keep in view, its tone, and whether we edited it. */
const PHOTOS: Record<
  string,
  {
    id: number;
    width: number;
    height: number;
    position?: string;
    tone: ServiceImageTone;
    edited?: boolean;
  }
> = {
  branding: { id: 15834507, width: 2000, height: 1125, position: "60% 50%", tone: "light" },
  "graphic-design": { id: 15555952, width: 2000, height: 1333, position: "50% 90%", tone: "light" },
  "ecommerce-design": { id: 9328756, width: 2000, height: 1333, position: "50% 60%", tone: "light", edited: true },
  "end-to-end-design": { id: 39588776, width: 2000, height: 1125, position: "48% 45%", tone: "dark" },
  "web-design": { id: 16037283, width: 2000, height: 1333, position: "50% 78%", tone: "dark" },
  "design-systems": { id: 17483874, width: 2000, height: 1125, position: "75% 30%", tone: "light" },
  "mobile-app-design": { id: 5053986, width: 1333, height: 2000, position: "50% 51%", tone: "dark", edited: true },
  "motion-interaction-design": { id: 27596758, width: 1382, height: 2000, position: "50% 49%", tone: "dark", edited: true },
  "product-design": { id: 7710043, width: 2000, height: 1333, position: "100% 70%", tone: "dark", edited: true },
  "saas-design": { id: 7675014, width: 1335, height: 2000, position: "50% 55%", tone: "light" },
  "ui-ux-design": { id: 3184612, width: 1335, height: 2000, position: "50% 40%", tone: "light" },
  "ux-audit": { id: 31714621, width: 2000, height: 1055, position: "66% 100%", tone: "dark" },
  "seo-content-strategy": { id: 5358113, width: 2000, height: 1333, position: "77% 35%", tone: "dark" },
  // Bottom 36% of the original cropped off.
  "social-media-content-marketing": { id: 7676399, width: 2000, height: 1920, position: "62% 38%", tone: "dark" },
  "paid-advertising": { id: 33923597, width: 1333, height: 2000, position: "20% 10%", tone: "dark" },
};

export function getServiceImage(slug: string): ServiceImage | undefined {
  const photo = PHOTOS[slug];
  if (!photo) return undefined;
  const file = `${slug}-${photo.id}${photo.edited ? "-edited" : ""}.webp`;
  return {
    src: `/images/services/${file}`,
    hero: `/images/services/hero/${file}`,
    tone: photo.tone,
    width: photo.width,
    height: photo.height,
    position: photo.position,
    source: `https://www.pexels.com/photo/${photo.id}/`,
  };
}

/*
 * Unused photos, kept so they can come back. To reuse one, save it from the link as described
 * at the top and put its id in PHOTOS. Add every replaced photo here.
 *
 * branding
 *   https://images.pexels.com/photos/8947637/pexels-photo-8947637.jpeg
 * design-systems
 *   https://images.pexels.com/photos/12441688/pexels-photo-12441688.jpeg (position "70% 5%")
 *   https://images.pexels.com/photos/28398622/pexels-photo-28398622.jpeg (position "22% 45%")
 *   https://images.pexels.com/photos/18069816/pexels-photo-18069816.png (position "62% 50%")
 *   https://images.pexels.com/photos/11200121/pexels-photo-11200121.jpeg (position "50% 58%")
 * ecommerce-design
 *   https://images.pexels.com/photos/7620626/pexels-photo-7620626.jpeg (position "50% 40%")
 * end-to-end-design
 *   https://images.pexels.com/photos/6219104/pexels-photo-6219104.jpeg
 * graphic-design
 *   https://images.pexels.com/photos/9421350/pexels-photo-9421350.jpeg
 * mobile-app-design
 *   https://images.pexels.com/photos/30909364/pexels-photo-30909364.jpeg
 * motion-interaction-design
 *   https://images.pexels.com/photos/5803242/pexels-photo-5803242.jpeg (position "50% 62%")
 * product-design
 *   https://images.pexels.com/photos/15543113/pexels-photo-15543113.jpeg (position "60% 50%")
 * saas-design
 *   https://images.pexels.com/photos/577210/pexels-photo-577210.jpeg
 * seo-content-strategy
 *   https://images.pexels.com/photos/13143737/pexels-photo-13143737.jpeg (position "38% 50%")
 * social-media-content-marketing
 *   https://images.pexels.com/photos/7482004/pexels-photo-7482004.jpeg
 * paid-advertising
 *   https://images.pexels.com/photos/4913828/pexels-photo-4913828.jpeg (position "76% 50%")
 *   https://images.pexels.com/photos/36519146/pexels-photo-36519146.jpeg
 * ui-ux-design
 *   https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg (position "50% 40%")
 * ux-audit
 *   https://images.pexels.com/photos/7947669/pexels-photo-7947669.jpeg (position "50% 45%")
 * web-design
 *   https://images.pexels.com/photos/326514/pexels-photo-326514.jpeg (position "50% 60%")
 */
