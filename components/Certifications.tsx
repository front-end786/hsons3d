"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { SITE_CONTENT } from "@/lib/content";
import { CLIENT_IMAGE_MAP } from "@/lib/images";
import { gsap } from "@/lib/gsap";

const CONFIG = {
  revealDuration: 0.6,
  revealStagger: 0.1,
  revealOffset: 18,
  triggerStart: "top 80%",
};

export function Certifications() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !section.current) return;
    const context = gsap.context(() => {
      gsap.fromTo("[data-cert-reveal]", { autoAlpha: 0, y: CONFIG.revealOffset }, {
        autoAlpha: 1,
        y: 0,
        duration: CONFIG.revealDuration,
        stagger: CONFIG.revealStagger,
        ease: "power2.out",
        scrollTrigger: { trigger: section.current, start: CONFIG.triggerStart, once: true },
      });
    }, section);
    return () => context.revert();
  }, []);

  return (
    <section id="certifications" ref={section} className="surface-light px-6 py-20 sm:px-10 sm:py-28 lg:px-16" aria-labelledby="certifications-heading">
      <div className="mx-auto max-w-7xl">
        <h2 id="certifications-heading" data-cert-reveal className="mb-10 font-display text-4xl font-extrabold tracking-tight sm:mb-14 sm:text-6xl">{SITE_CONTENT.certificationsHeading}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SITE_CONTENT.certifications.map((certification) => {
            const logo = certification.logoImageId && certification.logoImageId in CLIENT_IMAGE_MAP
              ? CLIENT_IMAGE_MAP[certification.logoImageId as keyof typeof CLIENT_IMAGE_MAP]
              : undefined;
            return <article key={certification.id} data-cert-reveal className="certification-card flex min-h-80 flex-col overflow-hidden rounded-2xl border border-brand-green/10 bg-brand-cream-soft p-5 sm:p-6">
              <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl bg-brand-cream">
                {logo ? <Image src={logo.path} alt={logo.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-contain p-5" /> : <p className="px-5 text-center font-display text-2xl font-bold text-brand-green">{certification.name}</p>}
              </div>
              {logo && <h3 className="mt-5 font-display text-lg font-bold leading-snug text-brand-green">{certification.name}</h3>}
              {certification.summary && <p className="mt-2 text-sm leading-relaxed text-text-light-muted">{certification.summary}</p>}
            </article>;
          })}
        </div>
      </div>
    </section>
  );
}
