"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const CONFIG = {
  duration: 1.15,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  touchMultiplier: 1.5,
  scrollToOffset: -88,
};

interface SmoothScrollProps {
  children: ReactNode;
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const lenis = prefersReducedMotion
      ? null
      : new Lenis({
          duration: CONFIG.duration,
          easing: CONFIG.easing,
          smoothWheel: CONFIG.smoothWheel,
          touchMultiplier: CONFIG.touchMultiplier,
        });

    const onScrollTo = (event: Event) => {
      const target = (event as CustomEvent<string>).detail;
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { offset: CONFIG.scrollToOffset });
      else document.querySelector(target)?.scrollIntoView({ behavior: "auto", block: "start" });
    };
    const onScrollToPosition = (event: Event) => {
      const position = (event as CustomEvent<number>).detail;
      if (!Number.isFinite(position)) return;
      if (lenis) lenis.scrollTo(position, { offset: 0 });
      else window.scrollTo({ top: position, behavior: "smooth" });
    };
    window.addEventListener("hsons:scroll-to", onScrollTo);
    window.addEventListener("hsons:scroll-to-position", onScrollToPosition);

    let onTick: ((time: number) => void) | undefined;
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      onTick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    } else {
      ScrollTrigger.refresh();
    }

    return () => {
      window.removeEventListener("hsons:scroll-to", onScrollTo);
      window.removeEventListener("hsons:scroll-to-position", onScrollToPosition);
      if (lenis && onTick) {
        gsap.ticker.remove(onTick);
        lenis.off("scroll", ScrollTrigger.update);
        lenis.destroy();
      }
    };
  }, []);

  return <>{children}</>;
}
