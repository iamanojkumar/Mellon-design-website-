"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./VideoMarquee.module.css";

export type MarqueeVideo = { src: string; poster: string; width: number; height: number; alt: string };

/**
 * Length of one loop, in seconds, until a video's own duration is known. The
 * drift is paced so a tile is the middle one for exactly one loop: it plays
 * once, start to finish, as it crosses the middle (about 80 px/s for a 400 px
 * tile).
 */
const LOOP_SECONDS = 5;
/**
 * Copies of the set in the row. The loop needs a full screen of tiles to the
 * right of wherever it wraps, even on very wide screens; tiles are videos with
 * preload="none" and a poster, so the extra copies cost almost nothing.
 */
const COPIES = 4;

/**
 * A row of short loop videos that drifts left as a marquee, where only the
 * tile at the middle of the screen plays, once, from the start; the others
 * show their poster. As the row moves, play passes to the next tile, and the
 * tile after it is preloaded so it starts on time.
 *
 * Unlike the project gallery marquee (components/projects/GalleryMarquee.tsx)
 * it never stops for hover, focus, wheel, swipe or drag: the drift is the
 * pacing that plays each video once, so it runs continuously, and the row is
 * not scrollable by hand. Only the pause button (moving content needs one)
 * stops it, drift and video together. Nothing moves or plays under
 * prefers-reduced-motion, or while the row is off screen. Only the first set
 * is exposed to assistive tech; the copies are hidden.
 */
export function VideoMarquee({
  videos,
  labels,
}: {
  videos: MarqueeVideo[];
  labels: { region: string; pause: string; play: string };
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const row = rowRef.current;
    if (!scroller || !row) return;
    const items = Array.from(row.children) as HTMLElement[];
    const players = items.map((item) => item.querySelector("video")!);

    /** Width of one set including the gap after it. */
    const period = () => {
      const copyStart = items[videos.length];
      return copyStart ? copyStart.offsetLeft - items[0].offsetLeft : 0;
    };

    // Start on the second copy (a full screen of tiles on either side), with
    // the first tile just entering the middle, half a tile right of center, so
    // it too gets a whole loop before the next one takes over.
    const first = items[videos.length];
    const halfPitch = items[1] ? (items[1].offsetLeft - items[0].offsetLeft) / 2 : 0;
    scroller.scrollLeft =
      first.offsetLeft - row.offsetLeft + first.offsetWidth / 2 - scroller.clientWidth / 2 - halfPitch + 1;

    let inView = false;
    let position = scroller.scrollLeft;
    let last = performance.now();
    let lastPick = 0;
    let active: HTMLVideoElement | null = null;

    /** Distance from one tile to the next: the drift covers it in one loop. */
    const speed = () => {
      const pitch = items[1] ? items[1].offsetLeft - items[0].offsetLeft : 0;
      const seconds = active && Number.isFinite(active.duration) && active.duration > 0 ? active.duration : LOOP_SECONDS;
      return pitch / seconds;
    };
    let frame = 0;

    // The tile whose center is nearest the middle of the screen plays.
    const pick = () => {
      const allowed = inView && !pausedRef.current && !reduceMotion;
      let next: HTMLVideoElement | null = null;
      let nextIndex = -1;
      if (allowed) {
        const middle = window.innerWidth / 2;
        let best = Infinity;
        for (let index = 0; index < items.length; index++) {
          const rect = items[index].getBoundingClientRect();
          const distance = Math.abs(rect.left + rect.width / 2 - middle);
          if (distance < best) {
            best = distance;
            next = players[index];
            nextIndex = index;
          }
        }
      }
      if (next === active) return;
      if (active) {
        active.closest("li")?.removeAttribute("data-active");
        // Back to its poster (load() resets the element; the file is cached).
        if (active.currentTime > 0) active.load();
        else active.pause();
      }
      active = next;
      if (active) {
        active.closest("li")?.setAttribute("data-active", "");
        active.currentTime = 0;
        active.play().catch(() => {
          // Autoplay refused (rare for muted video): leave it on its poster.
        });
        // The tile coming in from the right plays next: fetch it now.
        const upcoming = players[nextIndex + 1];
        if (upcoming) upcoming.preload = "auto";
      }
    };

    const tick = (now: number) => {
      // Capped so a frame after a background tab doesn't leap.
      const dt = Math.min(now - last, 120) / 1000;
      last = now;
      if (inView && !reduceMotion && !pausedRef.current) {
        // A float accumulator: scrollLeft may round, and a slow drift would stall.
        position += speed() * dt;
        const p = period();
        if (p > 0 && position >= 2 * p) position -= p;
        scroller.scrollLeft = position;
      }
      if (now - lastPick > 150) {
        lastPick = now;
        pick();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      pick();
    });
    visibility.observe(scroller);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      players.forEach((player) => player.pause());
    };
  }, [videos.length, reduceMotion]);

  // Pausing with the button also stops the playing tile at once (the loop
  // notices on its next pick, but a visitor pressing pause expects it now).
  useEffect(() => {
    if (!paused) return;
    rowRef.current?.querySelectorAll("video").forEach((video) => video.pause());
    rowRef.current?.querySelectorAll("[data-active]").forEach((item) => item.removeAttribute("data-active"));
  }, [paused]);

  return (
    <div className={styles.root}>
      <div
        ref={scrollerRef}
        className={styles.scroller}
        role="region"
        aria-label={labels.region}
      >
        <ul ref={rowRef} className={styles.row}>
          {Array.from({ length: COPIES }, (_, copy) =>
            videos.map((video, index) => (
              <li key={`${copy}-${index}`} className={styles.item} aria-hidden={copy > 0 ? "true" : undefined}>
                <video
                  src={video.src}
                  poster={video.poster}
                  width={video.width}
                  height={video.height}
                  muted
                  playsInline
                  preload="none"
                  disablePictureInPicture
                  disableRemotePlayback
                  draggable={false}
                  aria-label={copy > 0 ? undefined : video.alt}
                />
              </li>
            )),
          )}
        </ul>
      </div>
      {!reduceMotion && (
        <button
          type="button"
          className={styles.pause}
          aria-pressed={paused}
          aria-label={paused ? labels.play : labels.pause}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? (
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor">
              <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
