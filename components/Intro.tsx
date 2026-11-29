"use client";

import { useEffect, useRef } from "react";
import { SITE_CONTENT } from "@/lib/content";
import { gsap } from "@/lib/gsap";

const CONFIG = {
  duration: 0.7,
  stagger: 0.14,
  offset: 22,
  triggerStart: "top 78%",
};

export function Intro() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !section.current) return;
    const context = gsap.context(() => {
      gsap.fromTo("[data-intro-reveal]", { autoAlpha: 0, y: CONFIG.offset }, {
        autoAlpha: 1,
        y: 0,
        duration: CONFIG.duration,
        stagger: CONFIG.stagger,
        ease: "power2.out",
        scrollTrigger: { trigger: section.current, start: CONFIG.triggerStart, once: true },
      });
    }, section);
    return () => context.revert();
  }, []);

  return (
    <section id="about" ref={section} className="surface-light px-6 py-20 sm:px-10 sm:py-28 lg:px-16" aria-labelledby="intro-heading">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[0.9fr_1.1fr] md:gap-16 lg:gap-24">
        <h2 id="intro-heading" data-intro-reveal className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">{SITE_CONTENT.intro.heading}</h2>
        <div className="space-y-5 text-base leading-relaxed text-text-light-muted sm:text-lg">
          {SITE_CONTENT.intro.paragraphs.map((paragraph, index) => <p key={index} data-intro-reveal>{paragraph}</p>)}
        </div>
      </div>
    </section>
  );
}
