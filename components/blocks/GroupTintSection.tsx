"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

/** Where on the screen a group takes over, as a share of its height from the top. */
const LINE = 0.55;

/**
 * A `<section>` that knows which of its groups (`[data-group]`) is being read:
 * `data-tint` is that group's index, modulo `tints`. The CSS gives the section that
 * group's background and fades from one to the next. The first group's is the default,
 * so nothing depends on scripting.
 */
export function GroupTintSection({
  className,
  tints,
  children,
}: {
  className?: string;
  /** How many background colours the CSS cycles through. */
  tints: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const groups = Array.from(section.querySelectorAll<HTMLElement>("[data-group]"));
    if (groups.length < 2) return;
    // Fires whenever a group's edge crosses the line; the last group above it is current.
    const observer = new IntersectionObserver(
      () => {
        const line = window.innerHeight * LINE;
        let current = 0;
        groups.forEach((group, i) => {
          if (group.getBoundingClientRect().top <= line) current = i;
        });
        section.dataset.tint = String(current % tints);
      },
      { rootMargin: `-${LINE * 100}% 0px -${100 - LINE * 100}% 0px` },
    );
    groups.forEach((group) => observer.observe(group));
    return () => observer.disconnect();
  }, [tints]);

  return (
    <section ref={ref} className={className} data-tint="0">
      {children}
    </section>
  );
}
