"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import { MachineryStrip } from "@/components/MachineryStrip";
import { SITE_CONTENT } from "@/lib/content";

const CONFIG = {
  nearViewportMargin: "450px 0px",
};

const MachineryParticles = dynamic(
  () => import("@/components/MachineryParticles").then((module) => module.MachineryParticles),
  { ssr: false }
);

class ParticleErrorBoundary extends Component<{ onError: () => void; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    void error;
    void info;
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export function MachinerySection() {
  const [motionAllowed, setMotionAllowed] = useState<boolean | null>(null);
  const [touchDevice, setTouchDevice] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const content = SITE_CONTENT.machineryInteractive;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touch = window.matchMedia("(pointer: coarse)");
    const syncPreferences = () => {
      setMotionAllowed(!reduced.matches);
      setTouchDevice(touch.matches);
    };
    syncPreferences();
    reduced.addEventListener("change", syncPreferences);
    touch.addEventListener("change", syncPreferences);
    return () => {
      reduced.removeEventListener("change", syncPreferences);
      touch.removeEventListener("change", syncPreferences);
    };
  }, []);

  useEffect(() => {
    if (!sectionRef.current || nearViewport || motionAllowed !== true) return;
    if (!("IntersectionObserver" in window)) {
      const frame = window.requestAnimationFrame(() => setNearViewport(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const section = sectionRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearViewport(true);
      observer.disconnect();
    }, { rootMargin: CONFIG.nearViewportMargin, threshold: 0 });
    observer.observe(section);
    return () => observer.disconnect();
  }, [motionAllowed, nearViewport]);

  if (motionAllowed === false || fallback) return <MachineryStrip id="machinery" />;

  return (
    <section id="machinery" ref={sectionRef} className="relative isolate h-[100svh] w-full overflow-hidden bg-brand-green-deep text-brand-cream" aria-labelledby="interactive-machinery-heading">
      <div className="absolute inset-0 bg-gradient-to-b from-brand-green-deep/70 via-brand-green-deep/50 to-brand-green-deep/90" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col px-5 pb-5 pt-24 sm:px-10 sm:pb-7 sm:pt-28 lg:px-16">
        <div className="flex items-end justify-between gap-4">
          <h2 id="interactive-machinery-heading" className="max-w-[65vw] font-display text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">{content.heading}</h2>
          <p className="shrink-0 text-right text-xs font-medium text-brand-mint sm:text-sm">{touchDevice ? content.touchInstruction : content.desktopInstruction}</p>
        </div>
        {nearViewport ? (
          <ParticleErrorBoundary onError={() => setFallback(true)}>
            <MachineryParticles onFallback={() => setFallback(true)} />
          </ParticleErrorBoundary>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-brand-cream/85" aria-live="polite">{content.loadingLabel} {content.machines[0].name}</div>
        )}
      </div>
    </section>
  );
}
