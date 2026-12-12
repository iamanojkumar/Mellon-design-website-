"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { attachParallax } from "./ParallaxImage";
import { attachPhoneReveal } from "./attachReveal";

/**
 * The box around one image, for images `ParallaxImage` does not render (next/image, or
 * markup with more in it). On phones and tablets the image is revealed as it scrolls into
 * view; with `parallax` it also drifts inside the box at every width, which then must clip
 * (`overflow: hidden`) and be filled by the image.
 */
export function PhotoFrame({
  as: Tag = "span",
  className,
  style,
  parallax = false,
  children,
  ...rest
}: {
  as?: "span" | "div" | "li";
  className?: string;
  style?: CSSProperties;
  parallax?: boolean;
  children: ReactNode;
  "aria-hidden"?: "true";
  "data-lightbox-ignore"?: string;
  "data-no-image-fx"?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const frame = ref.current;
    const img = frame?.querySelector("img");
    if (!frame || !img) return;
    const detachParallax = parallax ? attachParallax(frame, img) : undefined;
    const detachReveal = attachPhoneReveal(frame, img);
    return () => {
      detachParallax?.();
      detachReveal();
    };
  }, [parallax]);

  return (
    <Tag ref={ref as never} className={className} style={style} {...rest}>
      {children}
    </Tag>
  );
}
