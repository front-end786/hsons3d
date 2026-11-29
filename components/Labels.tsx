"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { SITE_CONTENT } from "@/lib/content";
import { CLIENT_IMAGE_MAP } from "@/lib/images";
import { gsap } from "@/lib/gsap";

const CONFIG = {
  revealDuration: 0.65,
  revealStagger: 0.12,
  revealOffset: 22,
  triggerStart: "top 78%",
};

function FoldIcon({ variant }: { variant: number }) {
  const paths = [
    "M4 8h16M4 16h16M8 8v8",
    "M4 12h16M12 5v14M8 8l4 4 4-4",
    "M4 7h16M4 17h16M9 7v10",
    "M4 12h7l5-5h4v10h-4l-5-5",
    "M4 8h16M4 16h16M7 8v8M17 8v8",
  ];
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-green"><path d={paths[variant % paths.length]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function Labels() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !section.current) return;
    const context = gsap.context(() => {
      gsap.fromTo("[data-label-reveal]", { autoAlpha: 0, y: CONFIG.revealOffset }, {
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

  const labels = SITE_CONTENT.labels;
  const details = labels.details;
  return (
    <section id="products" ref={section} className="surface-light px-6 py-20 sm:px-10 sm:py-28 lg:px-16" aria-labelledby="labels-heading">
      <div className="mx-auto max-w-7xl">
        <h2 id="labels-heading" data-label-reveal className="mb-10 font-display text-4xl font-extrabold tracking-tight sm:mb-14 sm:text-6xl">{labels.heading}</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {labels.products.map((product) => {
            const productImageId = "imageId" in product && typeof product.imageId === "string" ? product.imageId : undefined;
            const image = productImageId && productImageId in CLIENT_IMAGE_MAP
              ? CLIENT_IMAGE_MAP[productImageId as keyof typeof CLIENT_IMAGE_MAP]
              : undefined;
            return <article key={product.id} data-label-reveal className="label-card group overflow-hidden rounded-2xl border border-brand-green/10 bg-brand-cream-soft shadow-sm transition-transform duration-300 md:hover:-translate-y-1.5">
              <div className="label-card-media relative aspect-[4/3] overflow-hidden bg-brand-green-deep">
                {image ? <Image src={image.path} alt={image.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw" className="label-card-image object-cover" /> : <h3 className="flex h-full items-center justify-center bg-gradient-to-br from-brand-green to-brand-green-deep px-5 text-center font-display text-2xl font-bold text-brand-cream">{product.name}</h3>}
              </div>
              <div className="p-5 sm:p-6">
                {image && <h3 className="font-display text-xl font-bold text-brand-green">{product.name}</h3>}
                <p className={`${image ? "mt-3" : ""} text-sm leading-relaxed text-text-light-muted`}>{product.description}</p>
                <p className="mt-4 border-t border-brand-green/10 pt-4 text-sm font-semibold leading-relaxed text-brand-green">{product.keySpecification}</p>
              </div>
            </article>;
          })}
        </div>

        <div data-label-reveal className="mt-12 border-t border-brand-green/15 pt-8 sm:mt-16">
          <h3 className="mb-6 text-xs font-semibold uppercase tracking-[0.22em] text-text-light-muted">{details.heading}</h3>
          <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
            <div><p className="text-sm font-semibold text-brand-green">{details.colours.label}</p><p className="mt-2 text-sm leading-relaxed text-text-light-muted">{details.colours.value}</p></div>
            <div><p className="text-sm font-semibold text-brand-green">{details.metallicThread.label}</p><p className="mt-2 text-sm leading-relaxed text-text-light-muted">{details.metallicThread.value}</p></div>
            <div className="sm:col-span-2 xl:col-span-1">
              <p className="text-sm font-semibold text-brand-green">{details.foldsLabel}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {labels.folds.map((fold, index) => <li key={fold} className="inline-flex items-center gap-1.5 rounded-full border border-brand-green/15 bg-brand-cream px-2.5 py-1.5 text-xs text-brand-green"><FoldIcon variant={index} />{fold}</li>)}
              </ul>
            </div>
            <div className="sm:col-span-2 xl:col-span-1"><p className="text-sm font-semibold text-brand-green">{details.yarnLabel}</p><p className="mt-2 text-sm leading-relaxed text-text-light-muted">{details.yarn}</p></div>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-brand-green/10 pt-5 text-sm font-semibold text-brand-green">
            <p>{details.leadTimes.rush}</p><p>{details.leadTimes.standard}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
