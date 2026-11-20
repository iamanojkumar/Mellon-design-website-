/**
 * Playback for the video tiles of the masonry wall, run as one queue for the
 * whole page so only one video ever plays.
 *
 * Automatic: of the video tiles mostly on screen, the queue starts with the
 * first in reading order (top to bottom, left to right within a row), plays it
 * through once (at most MAX_AUTO_MS), then moves to the next, wrapping back to
 * the first. Scrolling changes which tiles are on screen; the queue carries on
 * from wherever it was, and a tile that scrolls away stops.
 *
 * Hover (or keyboard focus): the tile under the pointer plays, looping, and
 * every other video is paused. When the pointer leaves, that video stops and
 * the automatic queue carries on with the tile after it.
 *
 * Nothing plays while the tab is hidden or under prefers-reduced-motion; the
 * tiles then simply show their poster.
 */

type Entry = {
  el: HTMLElement;
  video: HTMLVideoElement;
  visible: boolean;
  hovered: boolean;
  /** A video that refused to play (network, codec) is skipped from then on. */
  failed: boolean;
  onEnded: () => void;
};

/** Longest a video plays on its own before the queue moves on. */
const MAX_AUTO_MS = 12000;
/** Tiles whose tops are this close count as the same row. */
const ROW_TOLERANCE = 48;

const entries = new Set<Entry>();
let observer: IntersectionObserver | null = null;
let current: Entry | null = null;
let last: HTMLElement | null = null;
let capTimer: ReturnType<typeof setTimeout> | null = null;
let listening = false;

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readingOrder(a: Entry, b: Entry) {
  const ra = a.el.getBoundingClientRect();
  const rb = b.el.getBoundingClientRect();
  if (Math.abs(ra.top - rb.top) > ROW_TOLERANCE) return ra.top - rb.top;
  return ra.left - rb.left;
}

function clearCap() {
  if (capTimer !== null) {
    clearTimeout(capTimer);
    capTimer = null;
  }
}

function play(entry: Entry, restart: boolean) {
  const { video } = entry;
  if (restart || video.ended) video.currentTime = 0;
  const started = video.play();
  if (started) {
    started.catch((error: unknown) => {
      // A play() interrupted by a pause (hover moved on) is expected, not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      entry.failed = true;
      if (current === entry) {
        current = null;
        evaluate();
      }
    });
  }
}

function pauseAllExcept(keep: Entry | null) {
  for (const entry of entries) {
    if (entry !== keep && !entry.video.paused) entry.video.pause();
  }
}

/** Auto mode: the current video is done (ended, capped or scrolled away). Move on. */
function advance() {
  clearCap();
  if (current) {
    current.video.pause();
    last = current.el;
    current = null;
  }
  evaluate();
}

function startAuto(entry: Entry) {
  current = entry;
  entry.video.loop = false;
  play(entry, true);
  clearCap();
  capTimer = setTimeout(advance, MAX_AUTO_MS);
}

function evaluate() {
  if (document.hidden || reducedMotion()) {
    clearCap();
    pauseAllExcept(null);
    current = null;
    return;
  }

  // Hover wins over everything: that video plays, all others are paused.
  const hovered = [...entries].find((entry) => entry.hovered && !entry.failed);
  if (hovered) {
    if (current !== hovered) {
      clearCap();
      pauseAllExcept(hovered);
      current = hovered;
      hovered.video.loop = true;
      play(hovered, false);
    } else if (!hovered.video.loop) {
      // Already playing on its own: keep going from here, but loop and stop the cap.
      clearCap();
      hovered.video.loop = true;
      if (hovered.video.paused) play(hovered, false);
    }
    return;
  }

  // The hovered video was left: stop it and continue the queue after it.
  if (current && current.video.loop) {
    current.video.loop = false;
    current.video.pause();
    last = current.el;
    current = null;
    clearCap();
  }

  // The tile playing on its own is still on screen: let it finish.
  if (current && current.visible) return;
  if (current) {
    current.video.pause();
    last = current.el;
    current = null;
    clearCap();
  }

  const queue = [...entries].filter((entry) => entry.visible && !entry.failed).sort(readingOrder);
  pauseAllExcept(null);
  if (queue.length === 0) {
    last = null;
    return;
  }
  const lastIndex = queue.findIndex((entry) => entry.el === last);
  startAuto(queue[lastIndex + 1] ?? queue[0]);
}

function getObserver() {
  observer ??= new IntersectionObserver(
    (records) => {
      for (const record of records) {
        for (const entry of entries) {
          if (entry.el === record.target) entry.visible = record.intersectionRatio >= 0.5;
        }
      }
      evaluate();
    },
    { threshold: [0, 0.5] },
  );
  return observer;
}

function listen() {
  if (listening) return;
  listening = true;
  document.addEventListener("visibilitychange", evaluate);
}

export function registerVideoTile(el: HTMLElement, video: HTMLVideoElement) {
  if (typeof IntersectionObserver === "undefined") {
    return { setHovered: () => {}, unregister: () => {} };
  }
  const entry: Entry = {
    el,
    video,
    visible: false,
    hovered: false,
    failed: false,
    onEnded: () => {
      if (current === entry && !video.loop) advance();
    },
  };
  video.addEventListener("ended", entry.onEnded);
  entries.add(entry);
  listen();
  getObserver().observe(el);
  return {
    setHovered(hovered: boolean) {
      if (entry.hovered === hovered) return;
      entry.hovered = hovered;
      evaluate();
    },
    unregister() {
      video.removeEventListener("ended", entry.onEnded);
      video.pause();
      entries.delete(entry);
      observer?.unobserve(el);
      if (current === entry) {
        current = null;
        clearCap();
      }
      if (last === el) last = null;
      evaluate();
    },
  };
}
