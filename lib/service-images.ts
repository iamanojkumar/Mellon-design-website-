/**
 * One photo per service, the single place to change it. Used on the home page's service
 * cards; use `getServiceImage(slug)` wherever else a service needs its photo.
 *
 * Files live in public/images/services/ as `<service slug>-<Pexels photo id>.webp`, 2000px
 * on the long side at quality 88, made from Pexels' original (not its compressed sizes):
 * they are only the source next/image cuts the served sizes from. A new photo is a new file name, so no cache keeps serving the old
 * one. Delete the file it replaces, but keep its link: move it to the list of unused photos at
 * the bottom of this file.
 *
 * Shared by every locale. Beside the service's name the photo is decorative (alt=""); where
 * it stands alone, the page must supply localized alt text. All are from Pexels
 * (https://www.pexels.com/license/: free to use commercially, no credit needed).
 */
export type ServiceImage = {
  src: string;
  width: number;
  height: number;
  /** CSS object-position: what to keep in view when the photo is cropped. */
  position?: string;
  /** The photo's page on Pexels. */
  source: string;
};

/** Service slug → Pexels photo id, file size in px, and what to keep in view. */
const PHOTOS: Record<string, { id: number; width: number; height: number; position?: string }> = {
  branding: { id: 15834507, width: 2000, height: 1125, position: "60% 50%" },
  "graphic-design": { id: 15555952, width: 2000, height: 1333, position: "50% 90%" },
  "ecommerce-design": { id: 9328756, width: 2000, height: 1333, position: "50% 60%" },
  "end-to-end-design": { id: 39588776, width: 2000, height: 1125, position: "48% 45%" },
  "web-design": { id: 16037283, width: 2000, height: 1333, position: "50% 78%" },
  "design-systems": { id: 17483874, width: 2000, height: 1125, position: "75% 30%" },
  "mobile-app-design": { id: 5053986, width: 1333, height: 2000, position: "50% 51%" },
  "motion-interaction-design": { id: 27596758, width: 1382, height: 2000, position: "50% 49%" },
  "product-design": { id: 7710043, width: 2000, height: 1333, position: "100% 70%" },
  "saas-design": { id: 7675014, width: 1335, height: 2000, position: "50% 55%" },
  "ui-ux-design": { id: 3184612, width: 1335, height: 2000, position: "50% 40%" },
  "ux-audit": { id: 31714621, width: 2000, height: 1055, position: "66% 100%" },
  "seo-content-strategy": { id: 5358113, width: 2000, height: 1333, position: "77% 35%" },
  // Bottom 36% of the original cropped off.
  "social-media-content-marketing": { id: 7676399, width: 2000, height: 1920, position: "62% 38%" },
  "paid-advertising": { id: 33923597, width: 1333, height: 2000, position: "20% 10%" },
};

export function getServiceImage(slug: string): ServiceImage | undefined {
  const photo = PHOTOS[slug];
  if (!photo) return undefined;
  return {
    src: `/images/services/${slug}-${photo.id}.webp`,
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
