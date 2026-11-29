"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SITE_CONTENT } from "@/lib/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { playIntro, primeAudio } from "@/lib/sound";

const CONFIG = {
  duration: 3,
  exitDuration: 0.65,
  identityDelay: 0.5,
  ease: "power3.inOut",
};

export function Splash() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const exitTween = useRef<gsap.core.Tween | null>(null);
  const skipButton = useRef<HTMLButtonElement>(null);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    if (!root.current) {
      setVisible(false);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      ScrollTrigger.refresh();
      playIntro();
      return;
    }
    if (reducedMotion) {
      setVisible(false);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      ScrollTrigger.refresh();
      playIntro();
      return;
    }
    exitTween.current = gsap.to(root.current, {
      yPercent: -100,
      autoAlpha: 0,
      duration: CONFIG.exitDuration,
      ease: CONFIG.ease,
      onComplete: () => {
        setVisible(false);
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
        ScrollTrigger.refresh();
        playIntro();
      },
    });
  }, [reducedMotion]);

  useEffect(() => {
    primeAudio();
    if (!visible) return;
    const splashElement = root.current;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const main = document.querySelector<HTMLElement>("#main-content");
    const wasInert = main?.inert ?? false;
    if (main) main.inert = true;
    skipButton.current?.focus();
    const restoreBackground = () => {
      if (main) main.inert = wasInert;
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
    if (reducedMotion) {
      const frame = window.requestAnimationFrame(finish);
      return () => {
        window.cancelAnimationFrame(frame);
        restoreBackground();
      };
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(".splash-identity", { autoAlpha: 0, y: 12 }, {
        autoAlpha: 1, y: 0, duration: 0.7, delay: CONFIG.identityDelay,
        ease: "power2.out",
      });
      gsap.fromTo(".splash-progress", { scaleX: 0 }, {
        scaleX: 1, duration: CONFIG.duration, ease: "none",
      });
    }, root);
    const timer = window.setTimeout(finish, CONFIG.duration * 1000);
    const onSkip = () => finish();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        event.preventDefault();
        skipButton.current?.focus();
      }
    };
    window.addEventListener("hsons:skip-splash", onSkip);
    splashElement?.addEventListener("keydown", trapFocus);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hsons:skip-splash", onSkip);
      splashElement?.removeEventListener("keydown", trapFocus);
      exitTween.current?.kill();
      ctx.revert();
      restoreBackground();
    };
  }, [finish, reducedMotion, visible]);

  if (!visible) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-brand-green px-6 text-brand-cream" role="dialog" aria-modal="true" aria-label="Hsons introduction">
      <div className="w-full max-w-5xl text-center">
        <p className="mb-5 text-xs font-semibold tracking-[0.24em] text-brand-mint sm:text-sm">{SITE_CONTENT.opening.splash.signature}</p>
        <p className="font-display text-6xl font-extrabold tracking-tight sm:text-8xl md:text-[10rem]">{SITE_CONTENT.opening.splash.years}</p>
        <p className="splash-identity mx-auto mt-8 max-w-xl text-lg leading-relaxed text-brand-cream sm:text-2xl">{SITE_CONTENT.opening.splash.identity}</p>
        <div className="mx-auto mt-12 h-px w-full max-w-xs overflow-hidden bg-brand-cream/20" aria-hidden="true">
          <div className="splash-progress h-full origin-left bg-brand-mint" />
        </div>
      </div>
      <button ref={skipButton} type="button" onClick={finish} className="absolute right-6 top-6 rounded-full border border-brand-cream/30 px-5 py-2 text-sm text-brand-cream transition-colors hover:border-brand-mint hover:text-brand-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-mint">{SITE_CONTENT.opening.splash.skip}</button>
    </div>
  );
}
