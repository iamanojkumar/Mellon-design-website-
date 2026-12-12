"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import {
  getServerSettings,
  getSettings,
  subscribeSettings,
} from "@/lib/motion-settings";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Site-wide inertial smooth scroll (Lenis). Tunable live via the debug panel. */
export function SmoothScroll() {
  const pathname = usePathname();
  const s = useSyncExternalStore(subscribeSettings, getSettings, getServerSettings);
  const lenisRef = useRef<Lenis | null>(null);
  const latest = useRef(s);
  latest.current = s;

  useEffect(() => {
    if (
      !s.scrollEnabled ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const lenis = new Lenis({
      lerp: latest.current.scrollLerp,
      wheelMultiplier: latest.current.scrollWheelMultiplier,
      anchors: true,
    });
    lenisRef.current = lenis;
    let raf = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [s.scrollEnabled]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    lenis.options.lerp = s.scrollLerp;
    lenis.options.wheelMultiplier = s.scrollWheelMultiplier;
  }, [s.scrollLerp, s.scrollWheelMultiplier]);

  // A new page starts at the top. If the visitor clicked while the old page was still gliding,
  // Lenis would carry on to its old target and pull the new page down with it, so end the glide
  // in the same commit that shows the new page (stop + start is its public way to do that).
  useIsoLayoutEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis || lenis.isStopped) return;
    lenis.stop();
    lenis.start();
  }, [pathname]);

  return null;
}
