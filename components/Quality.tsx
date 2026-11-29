"use client";

import { useEffect, useRef } from "react";
import { SITE_CONTENT } from "@/lib/content";
import { gsap } from "@/lib/gsap";

const CONFIG = {
  start: "top 82%",
  end: "bottom 38%",
  lineDuration: 1,
  activeStepDuration: 0.08,
};

export function Quality() {
  const section = useRef<HTMLElement>(null);
  const process = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !process.current || !fill.current) return;
    const context = gsap.context(() => {
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      gsap.set(fill.current, {
        scaleX: mobile ? 1 : 0,
        scaleY: mobile ? 0 : 1,
        transformOrigin: mobile ? "center top" : "left center",
      });
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: process.current,
          start: CONFIG.start,
          end: CONFIG.end,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      timeline.to(fill.current, { scaleX: 1, scaleY: 1, duration: CONFIG.lineDuration, ease: "none" }, 0);
      SITE_CONTENT.quality.processSteps.forEach((_, index) => {
        const dot = dots.current[index];
        const label = labels.current[index];
        if (!dot || !label) return;
        timeline.to(dot, {
          backgroundColor: "#7FE3B3",
          borderColor: "#7FE3B3",
          duration: CONFIG.activeStepDuration,
          ease: "none",
        }, index / SITE_CONTENT.quality.processSteps.length);
        timeline.to(label, {
          color: "#7FE3B3",
          duration: CONFIG.activeStepDuration,
          ease: "none",
        }, index / SITE_CONTENT.quality.processSteps.length);
      });
    }, section);
    return () => context.revert();
  }, []);

  const quality = SITE_CONTENT.quality;
  return (
    <section id="quality" ref={section} className="surface-dark px-6 py-20 sm:px-10 sm:py-28 lg:px-16" aria-labelledby="quality-heading">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 md:grid-cols-[1.05fr_0.95fr] md:items-center md:gap-16">
          <div>
            <h2 id="quality-heading" className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{quality.heading}</h2>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-text-dark-muted sm:text-lg">{quality.copy}</p>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-brand-cream/80 sm:text-base">{quality.sampleDepartmentNote}</p>
          </div>
          <div className="quality-visual relative min-h-52 overflow-hidden rounded-2xl border border-brand-cream/15 bg-brand-green" role="img" aria-label={quality.visualCaption}>
            <div className="quality-visual-pattern absolute inset-0" aria-hidden="true" />
            <p className="absolute bottom-5 left-5 text-xs font-semibold uppercase tracking-[0.2em] text-brand-mint">{quality.visualCaption}</p>
          </div>
        </div>

        <div ref={process} className="quality-process relative mt-16 sm:mt-20">
          <div className="quality-process-track absolute" aria-hidden="true"><span ref={fill} className="quality-process-fill absolute inset-0 origin-left bg-brand-mint" /></div>
          <ol className="quality-process-steps relative grid grid-cols-1 gap-4 md:grid-cols-6 md:gap-3">
            {quality.processSteps.map((step, index) => <li key={step} className="quality-process-step relative z-[1] flex min-h-10 items-center gap-3 text-sm font-medium md:min-h-12 md:flex-col md:justify-start md:gap-3 md:text-center">
              <span ref={(node) => { dots.current[index] = node; }} className="quality-process-dot relative z-[1] h-4 w-4 shrink-0 rounded-full border border-brand-cream/45 bg-surface-dark" aria-hidden="true" />
              <span ref={(node) => { labels.current[index] = node; }} className="quality-process-label text-brand-cream">{step}</span>
            </li>)}
          </ol>
        </div>
      </div>
    </section>
  );
}
