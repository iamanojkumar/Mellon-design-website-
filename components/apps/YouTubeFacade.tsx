"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { AppYouTube } from "@/lib/apps";
import { attachPhoneReveal } from "@/components/motion/attachReveal";
import styles from "./YouTubeFacade.module.css";

/**
 * A YouTube video that costs nothing until it is played: the page shows our own
 * poster and a play button, and only a click loads the player (from
 * youtube-nocookie.com, starting at once). Without JavaScript the poster is a
 * plain link to the video on YouTube.
 */
export function YouTubeFacade({ video, playLabel }: { video: AppYouTube; playLabel: string }) {
  const [playing, setPlaying] = useState(false);
  const posterRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const frame = posterRef.current;
    if (!frame) return;
    return attachPhoneReveal(frame, frame.querySelector("img") ?? undefined);
  }, []);
  const watchUrl = `https://www.youtube.com/watch?v=${video.id}`;

  if (playing) {
    return (
      <div className={styles.frame}>
        <iframe
          className={styles.player}
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <a
      ref={posterRef}
      href={watchUrl}
      className={styles.frame}
      aria-label={`${playLabel}: ${video.title}`}
      onClick={(event) => {
        event.preventDefault();
        setPlaying(true);
      }}
    >
      <Image
        src={video.poster.src}
        alt={video.poster.alt}
        width={video.poster.width}
        height={video.poster.height}
        sizes="(min-width: 1200px) 1100px, 100vw"
        className={styles.poster}
        priority
      />
      <span className={styles.play} aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5.5v13l11-6.5z" />
        </svg>
      </span>
    </a>
  );
}
