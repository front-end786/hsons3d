"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { CLIENT_IMAGE_MAP } from "@/lib/images";
import { SITE_CONTENT } from "@/lib/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const CONFIG = {
  SLIDES: [
    {
      src: CLIENT_IMAGE_MAP["immersive-frame-a"].path,
      alt: CLIENT_IMAGE_MAP["immersive-frame-a"].alt,
      caption: SITE_CONTENT.immersiveScroll.captions[0],
      objectPosition: "50% 54%",
    },
    {
      src: CLIENT_IMAGE_MAP["immersive-frame-b"].path,
      alt: CLIENT_IMAGE_MAP["immersive-frame-b"].alt,
      caption: SITE_CONTENT.immersiveScroll.captions[1],
      objectPosition: "56% 48%",
    },
    {
      src: CLIENT_IMAGE_MAP["immersive-frame-c"].path,
      alt: CLIENT_IMAGE_MAP["immersive-frame-c"].alt,
      caption: SITE_CONTENT.immersiveScroll.captions[2],
      objectPosition: "45% 50%",
    },
  ],
  desktopScreensPerSlide: 1,
  mobileScreensPerSlide: 0.72,
  mobileBreakpoint: 768,
  overlap: 0.22,
  entryDuration: 0.22,
  exitDuration: 0.22,
  zoomStart: 1.25,
  zoomMiddle: 1,
  zoomEnd: 1.12,
  entranceOffsetPercent: 9,
  exitOffsetPercent: 3,
  directionPattern: ["right", "bottom"] as const,
  easing: "none",
  progressiveLoadDelay: 80,
};

const SLIDE_COUNT = CONFIG.SLIDES.length;

export function ImmersiveScroll() {
  const [visibleImageCount, setVisibleImageCount] = useState(1);
  const [failedIndexes, setFailedIndexes] = useState<number[]>([]);
  const section = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const motionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const settledIndexes = useRef(new Set<number>());
  const loadTimers = useRef<number[]>([]);

  const activeSlides = useMemo(
    () => CONFIG.SLIDES.map((slide, sourceIndex) => ({ slide, sourceIndex }))
      .filter(({ sourceIndex }) => !failedIndexes.includes(sourceIndex)),
    [failedIndexes]
  );

  useEffect(() => () => {
    loadTimers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !section.current || !activeSlides.length) return;

    const context = gsap.context(() => {
      const slides = activeSlides
        .map(({ sourceIndex }) => ({
          slide: slideRefs.current[sourceIndex],
          motion: motionRefs.current[sourceIndex],
          sourceIndex,
        }))
        .filter((item): item is { slide: HTMLElement; motion: HTMLDivElement; sourceIndex: number } => Boolean(item.slide && item.motion));

      if (!slides.length) return;
      const overlap = CONFIG.overlap;
      const zoomDuration = 1 - CONFIG.entryDuration - CONFIG.exitDuration;
      gsap.set(slides.map((item) => item.slide), { autoAlpha: 0 });
      gsap.set(slides.map((item) => item.motion), { scale: CONFIG.zoomStart, xPercent: 0, yPercent: 0, transformOrigin: "center center" });
      gsap.set(slides[0].slide, { autoAlpha: 1 });

      const timeline = gsap.timeline({
        defaults: { ease: CONFIG.easing },
        scrollTrigger: {
          trigger: section.current,
          pin: true,
          scrub: true,
          start: "top top",
          end: () => {
            const screensPerSlide = window.innerWidth < CONFIG.mobileBreakpoint
              ? CONFIG.mobileScreensPerSlide
              : CONFIG.desktopScreensPerSlide;
            return `+=${window.innerHeight * screensPerSlide * slides.length}`;
          },
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            slides.forEach((item, index) => {
              const fill = progressRefs.current[item.sourceIndex];
              if (!fill) return;
              const localProgress = Math.max(0, Math.min(1, self.progress * slides.length - index));
              fill.style.transform = `scaleY(${localProgress})`;
            });
          },
        },
      });

      slides.forEach((item, index) => {
        const direction = CONFIG.directionPattern[index % CONFIG.directionPattern.length];
        const startAt = index * (1 - overlap);
        const isFirst = index === 0;

        if (!isFirst) {
          timeline.fromTo(item.slide, { autoAlpha: 0 }, {
            autoAlpha: 1,
            duration: CONFIG.entryDuration,
            ease: CONFIG.easing,
          }, startAt);
          timeline.fromTo(item.motion, {
            scale: CONFIG.zoomStart,
            xPercent: direction === "right" ? CONFIG.entranceOffsetPercent : 0,
            yPercent: direction === "bottom" ? CONFIG.entranceOffsetPercent : 0,
          }, {
            scale: CONFIG.zoomStart,
            xPercent: 0,
            yPercent: 0,
            duration: CONFIG.entryDuration,
            ease: CONFIG.easing,
          }, startAt);
        }

        timeline.to(item.motion, {
          scale: CONFIG.zoomMiddle,
          duration: zoomDuration,
          ease: CONFIG.easing,
        }, startAt + CONFIG.entryDuration);
        timeline.to(item.motion, {
          scale: CONFIG.zoomEnd,
          xPercent: direction === "right" ? -CONFIG.exitOffsetPercent : 0,
          yPercent: direction === "bottom" ? -CONFIG.exitOffsetPercent : 0,
          duration: CONFIG.exitDuration,
          ease: CONFIG.easing,
        }, startAt + 1 - overlap);

        if (index < slides.length - 1) {
          timeline.to(item.slide, {
            autoAlpha: 0,
            duration: CONFIG.exitDuration,
            ease: CONFIG.easing,
          }, startAt + 1 - overlap);
        }
      });
    }, section);

    return () => context.revert();
  }, [activeSlides]);

  const onImageReady = (sourceIndex: number) => {
    if (settledIndexes.current.has(sourceIndex)) return;
    settledIndexes.current.add(sourceIndex);
    if (sourceIndex + 1 < SLIDE_COUNT) {
      const timer = window.setTimeout(() => {
        setVisibleImageCount((count) => Math.max(count, sourceIndex + 2));
      }, CONFIG.progressiveLoadDelay);
      loadTimers.current.push(timer);
    }
    if (settledIndexes.current.size === SLIDE_COUNT) ScrollTrigger.refresh();
  };

  const onImageError = (sourceIndex: number) => {
    if (settledIndexes.current.has(sourceIndex)) return;
    settledIndexes.current.add(sourceIndex);
    setFailedIndexes((indexes) => indexes.includes(sourceIndex) ? indexes : [...indexes, sourceIndex]);
    if (sourceIndex + 1 < SLIDE_COUNT) setVisibleImageCount((count) => Math.max(count, sourceIndex + 2));
    if (settledIndexes.current.size === SLIDE_COUNT) ScrollTrigger.refresh();
  };

  return (
    <section id="craft" ref={section} className="immersive-section relative isolate bg-brand-green-deep text-brand-cream" aria-label={SITE_CONTENT.immersiveScroll.ariaLabel}>
      {activeSlides.map(({ slide, sourceIndex }, index) => (
        <figure
          key={slide.src}
          ref={(node) => { slideRefs.current[sourceIndex] = node; }}
          className={`immersive-slide relative overflow-hidden bg-brand-green-deep ${index === 0 ? "is-first" : ""}`}
        >
          <div ref={(node) => { motionRefs.current[sourceIndex] = node; }} className="immersive-motion absolute inset-0">
            {sourceIndex < visibleImageCount && <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="100vw"
              priority={index === 0}
              loading={index === 0 ? undefined : "eager"}
              className="immersive-image object-cover"
              style={{ objectPosition: slide.objectPosition }}
              onLoad={() => onImageReady(sourceIndex)}
              onError={() => onImageError(sourceIndex)}
            />}
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[#071f18]/25 via-[#071f18]/30 to-[#071f18]/85" aria-hidden="true" />
          <figcaption className="absolute inset-x-6 bottom-8 z-10 flex items-end gap-4 sm:inset-x-10 sm:bottom-12 lg:inset-x-16">
            <span className="relative h-9 w-px shrink-0 overflow-hidden bg-brand-cream/40" aria-hidden="true">
              <span ref={(node) => { progressRefs.current[sourceIndex] = node; }} className="absolute inset-0 origin-bottom scale-y-0 bg-brand-mint" />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-[10px] font-semibold tracking-[0.18em] text-brand-mint sm:text-xs">{String(index + 1).padStart(2, "0")} / {String(activeSlides.length).padStart(2, "0")}</span>
              <p className="max-w-[calc(100vw-4.5rem)] truncate whitespace-nowrap text-sm font-medium text-brand-cream sm:text-base">{slide.caption}</p>
            </div>
          </figcaption>
        </figure>
      ))}
    </section>
  );
}
