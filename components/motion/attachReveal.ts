import { isPageHeld, subscribePageHold } from "@/lib/page-transition";
import styles from "./ImageReveal.module.css";

/** Reveal styles (see ImageReveal.module.css). Each image gets a random one. */
const EFFECTS = ["up", "corner-bl", "corner-br", "middle-ltr", "middle-rtl"] as const;
let lastEffect = -1;

/** Random effect, never the same one twice in a row across the page. */
function pickEffect(): string {
  let i = Math.floor(Math.random() * EFFECTS.length);
  if (i === lastEffect) i = (i + 1 + Math.floor(Math.random() * (EFFECTS.length - 1))) % EFFECTS.length;
  lastEffect = i;
  return EFFECTS[i];
}

/** How far below the viewport (px) an image starts loading. */
const PRELOAD_MARGIN = 800;
/** The reveal plays once the frame's top is this far up the viewport (fraction). */
const REVEAL_LINE = 0.9;
/** Where attachPhoneReveal applies: the widths that get the phone header and layout. */
const PHONE_MEDIA = "(max-width: 899.98px)";

/**
 * Image reveal (a random one of EFFECTS) when `frame` scrolls into view. Client-only: call it
 * from an effect. The frame is left fully visible until this runs (and for
 * reduced motion / no scripting), so nothing is ever stuck hidden.
 *
 * Position is checked from scroll/resize events with getBoundingClientRect
 * rather than an IntersectionObserver: the hidden frame is clipped to nothing,
 * which makes observer results unreliable (and native lazy-loading treats a
 * clipped image as off-screen, so it would never load). So we also start the
 * image loading ourselves, shortly before it's due, and arm the reveal only once
 * it has loaded — before that the frame is a ~0px box and "in view" means nothing.
 * A broken image still reveals rather than staying hidden.
 *
 * Returns a cleanup that restores the frame.
 */
export function attachReveal(frame: HTMLElement, img?: HTMLImageElement): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  frame.classList.add(styles.inView);
  frame.dataset.effect = pickEffect();
  frame.dataset.reveal = "pending";

  let loaded = !img || (img.complete && img.naturalWidth > 0);
  let revealed = false;
  // Settles for a broken image too, even one that failed before this ran.
  const settle = () => void img?.decode().then(onLoaded, onLoaded);

  const check = () => {
    if (revealed) return;
    // Wait out a page transition: the reveal would otherwise play behind the curtain.
    if (isPageHeld()) return;
    const rect = frame.getBoundingClientRect();
    const vh = window.innerHeight;
    const vw = window.innerWidth;

    if (!loaded) {
      const near = rect.top < vh + PRELOAD_MARGIN && rect.left < vw + PRELOAD_MARGIN;
      if (img && near && img.loading !== "eager") {
        img.loading = "eager";
        settle();
      }
      return;
    }

    // Sideways too: a tile in a horizontal row waits until the row brings it in.
    const inView =
      rect.bottom > 0 && rect.top < vh * REVEAL_LINE && rect.right > 0 && rect.left < vw * REVEAL_LINE;
    if (rect.height > 0 && inView) {
      revealed = true;
      frame.dataset.reveal = "in";
      stop();
    }
  };

  // A few rect reads per scroll event is cheap, and unlike requestAnimationFrame
  // this still runs when the tab isn't being rendered.
  const schedule = check;

  // The page getting taller or shorter (a filter, "Show more") can bring a frame into
  // view without any scrolling.
  const layoutWatch = new ResizeObserver(() => schedule());

  const unsubscribeHold = subscribePageHold(() => schedule());

  function onLoaded() {
    if (loaded) return;
    loaded = true;
    schedule();
  }

  const stop = () => {
    window.removeEventListener("scroll", schedule, { capture: true });
    window.removeEventListener("resize", schedule);
    layoutWatch.disconnect();
    unsubscribeHold();
    img?.removeEventListener("load", onLoaded);
    img?.removeEventListener("error", onLoaded);
  };

  // Capture: scrolling inside a horizontal row does not bubble.
  window.addEventListener("scroll", schedule, { passive: true, capture: true });
  window.addEventListener("resize", schedule);
  layoutWatch.observe(document.body);
  if (img && !loaded) {
    img.addEventListener("load", onLoaded, { once: true });
    img.addEventListener("error", onLoaded, { once: true });
    if (img.loading === "eager") settle();
  }
  check();

  return () => {
    revealed = true;
    stop();
    delete frame.dataset.reveal;
    delete frame.dataset.effect;
    frame.classList.remove(styles.inView);
  };
}

/**
 * The same reveal on phones and tablets only. Every content image on the site gets it
 * there; wider screens keep it to the images inside project and blog text. Follows the
 * screen width live, and an image that has been revealed is never hidden again.
 */
export function attachPhoneReveal(frame: HTMLElement, img?: HTMLImageElement): () => void {
  const query = window.matchMedia(PHONE_MEDIA);
  let detach: (() => void) | null = null;
  let done = false;

  const stop = () => {
    done ||= frame.dataset.reveal === "in";
    detach?.();
    detach = null;
  };
  const sync = () => {
    if (!query.matches) stop();
    else if (!detach && !done) detach = attachReveal(frame, img);
  };

  sync();
  query.addEventListener("change", sync);
  return () => {
    query.removeEventListener("change", sync);
    stop();
  };
}

/** Class for a frame that should reveal on page load (CSS-only, hero images). */
export const revealOnLoadClass = styles.onLoad;
