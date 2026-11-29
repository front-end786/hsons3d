"use client";

import { useEffect, useRef } from "react";
import { SITE_CONTENT } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { OpeningVideo } from "@/components/OpeningVideo";

const CONFIG = {
  scrollLength: "+=700%",
  beatDuration: 1,
  fadeDuration: 0.22,
  slideOffset: 30,
  blur: 8,
  scaleFrom: 0.98,
  ease: "power2.inOut",
};

export function OpeningSequence() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches || !section.current) return;
    const context = gsap.context(() => {
      const beats = Array.from(section.current!.querySelectorAll<HTMLElement>(".opening-stage"));
      gsap.set(beats, { autoAlpha: 0, y: CONFIG.slideOffset, filter: `blur(${CONFIG.blur}px)`, scale: CONFIG.scaleFrom });
      gsap.set(beats[0], { autoAlpha: 1, y: 0, filter: "blur(0px)", scale: 1 });
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: section.current, pin: true, scrub: true, start: "top top", end: CONFIG.scrollLength, invalidateOnRefresh: true },
      });
      beats.forEach((beat, index) => {
        if (index === 0) return;
        const position = index * CONFIG.beatDuration;
        timeline.to(beats[index - 1], { autoAlpha: 0, y: -CONFIG.slideOffset, filter: `blur(${CONFIG.blur}px)`, scale: CONFIG.scaleFrom, duration: CONFIG.fadeDuration, ease: CONFIG.ease }, position - CONFIG.fadeDuration);
        timeline.fromTo(beat, { autoAlpha: 0, y: CONFIG.slideOffset, filter: `blur(${CONFIG.blur}px)`, scale: CONFIG.scaleFrom }, { autoAlpha: 1, y: 0, filter: "blur(0px)", scale: 1, duration: CONFIG.fadeDuration, ease: CONFIG.ease }, position);
      });
    }, section);
    return () => context.revert();
  }, []);

  const content = SITE_CONTENT.opening;
  return (
      <section ref={section} className="opening-sequence relative isolate bg-surface-dark text-brand-cream" aria-label="Our story">
      <OpeningVideo />
      <div className="video-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl items-center px-6 py-20 sm:px-10 lg:px-16">
        <p className="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.24em] text-brand-cream/80 motion-reduce:hidden">{content.scrollHint} <span aria-hidden="true">↓</span></p>
        <div className="absolute bottom-8 right-8 hidden items-center gap-2 text-xs tracking-widest text-brand-cream md:flex" aria-hidden="true"><span>01</span><span className="h-px w-16 bg-brand-mint"/><span>04</span></div>
        <div className="opening-stages relative w-full">
          <article className="opening-stage max-w-4xl">
            <h1 className="font-display text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl lg:text-8xl">{content.hero.headline}</h1>
            <p className="mt-7 max-w-3xl text-lg leading-relaxed text-brand-cream sm:text-xl">{content.hero.supportingLine}</p>
            <div className="mt-9 flex flex-wrap gap-4"><a href={content.hero.primaryCta.href} className="rounded-full bg-brand-mint px-7 py-3.5 font-semibold text-brand-green transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mint">{content.hero.primaryCta.label}</a><a href={content.hero.secondaryCta.href} className="rounded-full border border-brand-cream/60 px-7 py-3.5 font-semibold text-brand-cream transition-colors hover:border-brand-mint hover:text-brand-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mint">{content.hero.secondaryCta.label}</a></div>
          </article>
          <article id="story" className="opening-stage max-w-4xl">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-brand-mint">{content.story.eyebrow}</p>
            <h2 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-7xl">{content.story.heading}</h2>
            <p className="mt-7 max-w-3xl text-lg leading-relaxed text-brand-cream sm:text-xl">{content.story.subline}</p>
          </article>
          {content.chapters.map((chapter) => <article key={chapter.number} className="opening-stage max-w-4xl">
            <p className="font-display text-8xl font-extrabold leading-none text-brand-mint sm:text-[10rem]">{chapter.number}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-mint sm:text-sm"><span>{chapter.tag}</span><span className="h-px w-8 bg-brand-mint/60"/><span>{chapter.label}</span></div>
            <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight sm:text-6xl">{chapter.title}</h2>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-brand-cream sm:text-xl">{chapter.text}</p>
          </article>)}
        </div>
      </div>
    </section>
  );
}
