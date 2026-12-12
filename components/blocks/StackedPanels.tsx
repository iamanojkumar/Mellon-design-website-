"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

const GAP = 16; // px between whatever the panels stick below and the first panel
const HEADER_SLIDE_MS = 500; // the phone header's hide/show transition, plus a margin

/**
 * Bottom edge of the floating site header: 0 where the header scrolls with the page, and
 * on phones while its bar is slid away. (On desktop it only turns, and keeps its place.)
 */
function headerBottom(): number {
  const header = document.querySelector<HTMLElement>("header");
  if (!header || getComputedStyle(header).position !== "fixed") return 0;
  const phone = window.matchMedia("(max-width: 899.98px)").matches;
  const bar = phone ? header.querySelector("[data-header-bar]") : null;
  return Math.max(0, (bar ?? header).getBoundingClientRect().bottom);
}

/**
 * Stacks elements as sticky panels that slide over each other on scroll. The
 * panels are the wrapper's children by default, or whatever `selector` picks
 * inside it (e.g. the cards of a grid). Each panel gets `--stick` (its sticky
 * top) and `--depth` (how many panels now cover it, 0..n, eased by scroll),
 * which the CSS turns into a smaller, tilted card, so the panel at the back is
 * the narrowest and the front one the widest. A panel taller than the screen
 * sticks by its bottom edge instead, so it is read in full first.
 *
 * Panels let go at the end of the wrapper. Left alone, the last one (which sticks lowest)
 * goes first and slides over the ones behind. `--hold` is the extra room each panel needs
 * below it so that all let go together, and `--pull` takes the same room back above the
 * next one; CSS that uses them as margins keeps the stepped look while it scrolls away.
 *
 * Panels side by side in a grid count as one step: they stick, shrink and let go as a row.
 *
 * The panels stick below the floating site header, and follow it as it slides on phones.
 * With `belowPrevious`, the panels also stick below the wrapper's previous sibling (a group
 * heading). The shared parent then gets `--sticky-top`, so the CSS can pin that heading under
 * the header, and `--heading-hold`, the heading's own `--hold`.
 *
 * Stacking (`data-stacked` on the wrapper) is on only while `media` matches and
 * reduced motion is off; otherwise the panels stay in normal flow.
 */
export function StackedPanels({
  className,
  children,
  media = "all",
  selector = ":scope > *",
  step = 24,
  belowPrevious = false,
}: {
  className?: string;
  children: ReactNode;
  /** Media query the stacking is limited to. */
  media?: string;
  /** Which elements inside the wrapper are the panels. */
  selector?: string;
  /** px each later panel sticks below the one before it. */
  step?: number;
  /** Stick below the wrapper's previous sibling (a sticky heading) too. */
  belowPrevious?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const all = Array.from(root.querySelectorAll<HTMLElement>(selector));
    const heading = belowPrevious ? (root.previousElementSibling as HTMLElement | null) : null;
    const query = window.matchMedia(`${media} and (prefers-reduced-motion: no-preference)`);
    let rows: HTMLElement[][] = [];
    let heights: number[] = [];
    let headingHeight = 0;
    let enabled = false;
    let raf = 0;

    const measure = () => {
      // Panels hidden at this screen size (display: none) take no part.
      const panels = all.filter((panel) => panel.getClientRects().length > 0);
      const grid = panels[0] ? getComputedStyle(panels[0].parentElement!) : null;
      const cols = grid?.display === "grid" ? grid.gridTemplateColumns.split(" ").length : 1;
      rows = [];
      for (let i = 0; i < panels.length; i += cols) rows.push(panels.slice(i, i + cols));
      heights = rows.map((row) => Math.max(...row.map((panel) => panel.offsetHeight)));
      headingHeight = heading?.getClientRects().length ? heading.offsetHeight : 0;
      enabled = query.matches && rows.length > 1;
      root.toggleAttribute("data-stacked", enabled);
      if (!enabled) all.forEach((panel) => panel.style.removeProperty("--depth"));
      update();
    };

    const update = () => {
      raf = 0;
      const header = headerBottom();
      if (heading) root.parentElement?.style.setProperty("--sticky-top", `${header}px`);
      if (!enabled) return;
      const top = header + headingHeight + GAP;
      const set = (row: HTMLElement[], name: string, value: string) =>
        row.forEach((panel) => panel.style.setProperty(name, value));
      const sticks = rows.map((row, i) => {
        const wanted = top + i * step;
        // A panel taller than the screen sticks once its bottom edge is on
        // screen, so all of it has been seen before the next one covers it.
        const stick = Math.min(wanted, window.innerHeight - heights[i] - GAP);
        set(row, "--stick", `${stick}px`);
        // Shrink around the line where the panel's visible part starts.
        set(row, "--origin-y", `${wanted - stick}px`);
        return stick;
      });
      // The lowest edge of the finished stack: everything holds on until the wrapper ends there.
      const end = Math.max(...sticks.map((stick, i) => stick + heights[i]));
      let pull = 0;
      rows.forEach((row, i) => {
        set(row, "--pull", `${-pull}px`);
        pull = end - sticks[i] - heights[i];
        set(row, "--hold", `${pull}px`);
      });
      if (heading) {
        const hold = Math.max(0, end - header - headingHeight);
        root.parentElement?.style.setProperty("--heading-hold", `${hold}px`);
      }
      // How far each row has slid over the one before it, 0..1: 0 until it
      // starts to overlap that row, 1 once it is stuck in place.
      const progress = rows.map((row, i) => {
        if (i === 0) return 0;
        const range = Math.max(1, sticks[i - 1] + heights[i - 1] - sticks[i]);
        const distance = row[0].getBoundingClientRect().top - sticks[i];
        return Math.min(1, Math.max(0, 1 - distance / range));
      });
      rows.forEach((row, i) => {
        let depth = 0;
        for (let j = i + 1; j < rows.length; j++) depth += progress[j];
        set(row, "--depth", depth.toFixed(3));
      });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // Follow the header frame by frame while it slides away or back.
    let follow = 0;
    const followHeader = () => {
      const until = performance.now() + HEADER_SLIDE_MS;
      cancelAnimationFrame(follow);
      const loop = () => {
        update();
        if (performance.now() < until) follow = requestAnimationFrame(loop);
      };
      follow = requestAnimationFrame(loop);
    };
    const header = document.querySelector("header");
    const headerWatch = new MutationObserver(followHeader);
    if (header) headerWatch.observe(header, { attributes: true, attributeFilter: ["data-condensed"] });

    measure();
    const resize = new ResizeObserver(measure);
    all.forEach((panel) => resize.observe(panel));
    if (heading) resize.observe(heading);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    query.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(follow);
      headerWatch.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      query.removeEventListener("change", measure);
    };
  }, [media, selector, step, belowPrevious]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
