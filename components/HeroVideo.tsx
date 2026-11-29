"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/useMediaQuery";

const CONFIG = {
  source: "/videos/hero-machinery.mp4",
  poster: "/images/hero-poster.jpg",
  intersectionThreshold: 0.01,
};

export function HeroVideo() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [inViewport, setInViewport] = useState(false);
  const [failed, setFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const shouldPlay = inViewport && !reducedMotion && !failed;

  useEffect(() => {
    if (!container.current) return;
    const observer = new IntersectionObserver(([entry]) => setInViewport(entry.isIntersecting), { threshold: CONFIG.intersectionThreshold });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const syncPlayback = () => {
      if (!shouldPlay || document.hidden) {
        element.pause();
        return;
      }
      const playPromise = element.play();
      if (playPromise && typeof playPromise.catch === "function") playPromise.catch(() => undefined);
    };
    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      document.removeEventListener("visibilitychange", syncPlayback);
      element.pause();
    };
  }, [shouldPlay]);

  return (
    <div ref={container} className="absolute inset-0 overflow-hidden bg-[linear-gradient(135deg,#0b3d2e,#071f18)]" aria-hidden="true">
      {!posterFailed && <Image src={CONFIG.poster} alt="" fill sizes="100vw" loading="lazy" className="object-cover object-center" onError={() => setPosterFailed(true)} />}
      {shouldPlay && <video ref={video} src={CONFIG.source} className="absolute inset-0 h-full w-full object-cover object-center" muted autoPlay loop playsInline preload="metadata" poster={CONFIG.poster} onError={() => setFailed(true)} />}
    </div>
  );
}
