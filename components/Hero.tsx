"use client";

import { useEffect, useRef } from "react";
import { SITE_CONTENT } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { HeroVideo } from "@/components/HeroVideo";

const CONFIG = {
  entranceDuration: 0.7,
  entranceStagger: 0.12,
  entranceOffset: 24,
  countDuration: 1.25,
  countEase: "power1.out",
  triggerStart: "top 72%",
};

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const values = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !section.current) return;
    const context = gsap.context(() => {
      gsap.fromTo("[data-hero-reveal]", { autoAlpha: 0, y: CONFIG.entranceOffset }, {
        autoAlpha: 1,
        y: 0,
        duration: CONFIG.entranceDuration,
        stagger: CONFIG.entranceStagger,
        ease: "power3.out",
        scrollTrigger: { trigger: section.current, start: CONFIG.triggerStart, once: true },
      });

      const counterTimeline = gsap.timeline({
        scrollTrigger: { trigger: section.current, start: CONFIG.triggerStart, once: true },
      });
      SITE_CONTENT.stats.forEach((stat, index) => {
        const node = values.current[index];
        const match = stat.value.match(/^(\d+)(.*)$/);
        if (!node || !match) return;
        const target = Number(match[1]);
        const suffix = match[2];
        const counter = { value: 0 };
        counterTimeline.to(counter, {
          value: target,
          duration: CONFIG.countDuration,
          ease: CONFIG.countEase,
          onUpdate: () => { node.textContent = `${Math.round(counter.value)}${suffix}`; },
          onComplete: () => { node.textContent = stat.value; },
        }, 0);
      });
    }, section);
    return () => context.revert();
  }, []);

  return (
    <section ref={section} className="hero-section relative isolate flex min-h-screen items-center overflow-hidden bg-brand-green-deep text-brand-cream" aria-label={SITE_CONTENT.hero2.headline}>
      <HeroVideo />
      <div className="absolute inset-0 bg-gradient-to-r from-[#071f18]/95 via-[#071f18]/82 to-[#071f18]/68" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-7xl px-6 py-28 sm:px-10 lg:px-16">
        <div className="max-w-4xl">
          <h2 data-hero-reveal className="font-display text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl lg:text-8xl">{SITE_CONTENT.hero2.headline}</h2>
          <p data-hero-reveal className="mt-7 max-w-3xl text-lg leading-relaxed text-brand-cream sm:text-xl">{SITE_CONTENT.hero2.supportingLine}</p>
          <div data-hero-reveal className="mt-9 flex flex-wrap gap-4">
            <a href={SITE_CONTENT.hero2.primaryCta.href} onClick={(event) => { event.preventDefault(); window.history.pushState(null, "", SITE_CONTENT.hero2.primaryCta.href); window.dispatchEvent(new CustomEvent("hsons:scroll-to", { detail: SITE_CONTENT.hero2.primaryCta.href })); }} className="rounded-full bg-brand-mint px-7 py-3.5 font-semibold text-brand-green transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mint">{SITE_CONTENT.hero2.primaryCta.label}</a>
            <a href={SITE_CONTENT.hero2.secondaryCta.href} onClick={(event) => { event.preventDefault(); window.history.pushState(null, "", SITE_CONTENT.hero2.secondaryCta.href); window.dispatchEvent(new CustomEvent("hsons:scroll-to", { detail: SITE_CONTENT.hero2.secondaryCta.href })); }} className="rounded-full border border-brand-cream/60 px-7 py-3.5 font-semibold text-brand-cream transition-colors hover:border-brand-mint hover:text-brand-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mint">{SITE_CONTENT.hero2.secondaryCta.label}</a>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-5 border-t border-brand-cream/25 pt-6 sm:mt-14 sm:gap-8 sm:pt-8 lg:max-w-4xl">
            {SITE_CONTENT.stats.map((stat, index) => {
              return <div key={stat.label} className="min-w-0">
                <p className="font-display text-3xl font-bold text-brand-mint sm:text-4xl"><span ref={(node) => { values.current[index] = node; }}>{stat.value}</span></p>
                <p className="mt-1 text-sm text-brand-cream/85 sm:text-base">{stat.label}</p>
              </div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
