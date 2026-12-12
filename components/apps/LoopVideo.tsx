"use client";

import { useEffect, useRef, useState } from "react";
import { attachPhoneReveal } from "@/components/motion/attachReveal";
import styles from "./Apps.module.css";

/**
 * A short, silent, GIF-style loop (an app's sample output). Loads nothing until
 * it nears the screen (preload="none" plus a poster), plays only while on
 * screen, and has a pause/play button (WCAG 2.2.2: it loops forever). Under
 * prefers-reduced-motion it waits on its poster until the visitor presses play.
 */
export function LoopVideo({
  src,
  poster,
  width,
  height,
  alt,
  pauseLabel,
  playLabel,
  className,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  alt: string;
  pauseLabel: string;
  playLabel: string;
  className?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);

  // Phones: its poster is revealed as it scrolls into view, like every image there.
  useEffect(() => (frameRef.current ? attachPhoneReveal(frameRef.current) : undefined), []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const video = videoRef.current;
    if (!video) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "200px 0px",
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (inView && !paused) {
      video.play().catch(() => setPaused(true));
    } else {
      video.pause();
    }
  }, [inView, paused]);

  return (
    <div ref={frameRef} className={[styles.loop, className].filter(Boolean).join(" ")} style={{ aspectRatio: `${width} / ${height}` }}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        width={width}
        height={height}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-label={alt}
      />
      <button
        type="button"
        className={styles.loopToggle}
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? playLabel : pauseLabel}
      </button>
    </div>
  );
}
