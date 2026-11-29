"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { SITE_CONTENT } from "@/lib/content";

const CONFIG = { autoplayMs: 4800 };

export function Brands() {
  const brands = SITE_CONTENT.brands;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);

  const select = useCallback((index: number) => {
    if (!brands.length) return;
    const next = (index + brands.length) % brands.length;
    setActive(next);
    track.current?.children[next]?.scrollIntoView({ behavior: reducedMotion.current ? "auto" : "smooth", block: "nearest", inline: "center" });
  }, [brands.length]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.current = media.matches;
    const onChange = () => { reducedMotion.current = media.matches; };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!track.current || brands.length < 2) return;
    const observer = new IntersectionObserver((entries) => {
      const mostVisible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!mostVisible) return;
      const index = Array.from(track.current?.children ?? []).indexOf(mostVisible.target as Element);
      if (index >= 0) setActive(index);
    }, { root: track.current, threshold: [0.55, 0.75] });
    Array.from(track.current.children).forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [brands.length]);

  useEffect(() => {
    if (!brands.length || paused || reducedMotion.current || brands.length < 2) return;
    const timer = window.setInterval(() => {
      if (!reducedMotion.current) select(active + 1);
    }, CONFIG.autoplayMs);
    return () => window.clearInterval(timer);
  }, [active, brands.length, paused, select]);

  return (
    <section id="brands" className="surface-light px-6 py-16 sm:px-10 lg:px-16" aria-label={SITE_CONTENT.brandsSection.heading}>
      {brands.length > 0 ? (
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 font-display text-3xl font-extrabold sm:text-5xl">{SITE_CONTENT.brandsSection.heading}</h2>
          <div className="relative" role="region" aria-roledescription="carousel" aria-label={SITE_CONTENT.brandsSection.heading} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
            <div ref={track} tabIndex={0} data-lenis-prevent className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green" onKeyDown={(event) => { if (event.key === "ArrowRight") { event.preventDefault(); select(active + 1); } if (event.key === "ArrowLeft") { event.preventDefault(); select(active - 1); } }}>
              {brands.map((brand) => <article key={brand.id} className="flex min-h-52 min-w-[80%] snap-center flex-col items-center justify-center gap-5 rounded-2xl border border-brand-green/15 bg-brand-cream px-8 py-10 sm:min-w-[42%] lg:min-w-[30%]" aria-roledescription="slide"><Image src={brand.logoPath} alt={`${brand.name} logo`} width={220} height={100} className="h-20 w-auto max-w-full object-contain" /><p className="text-center font-semibold">{brand.name}</p></article>)}
            </div>
            <div className="mt-5 flex items-center justify-center gap-4">
              <button type="button" className="rounded-full border border-brand-green/30 px-4 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green" aria-label={SITE_CONTENT.brandsSection.previousLabel} onClick={() => select(active - 1)}>←</button>
              <div className="flex gap-2" role="group" aria-label={SITE_CONTENT.brandsSection.chooseSlideLabel}>{brands.map((brand, index) => <button key={brand.id} type="button" className={`h-3 w-3 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green ${index === active ? "bg-brand-green" : "bg-brand-green/25"}`} aria-label={`${SITE_CONTENT.brandsSection.slideLabelPrefix} ${index + 1}`} aria-current={index === active ? "true" : undefined} onClick={() => select(index)} />)}</div>
              <button type="button" className="rounded-full border border-brand-green/30 px-4 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-green" aria-label={SITE_CONTENT.brandsSection.nextLabel} onClick={() => select(active + 1)}>→</button>
            </div>
          </div>
        </div>
      ) : process.env.NODE_ENV !== "production" ? (
        <div className="mx-auto max-w-7xl rounded-2xl border border-dashed border-brand-green/40 px-6 py-8 text-center text-brand-green">{SITE_CONTENT.brandsSection.placeholder}</div>
      ) : null}
      <div className="mx-auto mt-10 max-w-7xl">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-brand-green">{SITE_CONTENT.brandsSection.industriesHeading}</h2>
        <ul className="flex flex-wrap gap-2">{SITE_CONTENT.industries.map((industry) => <li key={industry} className="rounded-full border border-brand-green/20 px-4 py-2 text-sm">{industry}</li>)}</ul>
      </div>
    </section>
  );
}
