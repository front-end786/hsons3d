"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/useMediaQuery";

const CONFIG = {
  landscape: { src: "/videos/opening-landscape.mp4", poster: "/images/opening-poster-landscape.jpg" },
  portrait: { src: "/videos/opening-portrait.mp4", poster: "/images/opening-poster-portrait.jpg" },
  intersectionThreshold: 0.01,
};

export function OpeningVideo() {
  const portrait = useMediaQuery("(orientation: portrait)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [nearViewport, setNearViewport] = useState(false);
  const [failed, setFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const source = portrait ? CONFIG.portrait : CONFIG.landscape;
  const shouldPlay = nearViewport && !reducedMotion && !failed;

  useEffect(() => {
    if (!container.current) return;
    const observer = new IntersectionObserver(([entry]) => setNearViewport(entry.isIntersecting), { threshold: CONFIG.intersectionThreshold });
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
  }, [shouldPlay, source.src]);

  return (
    <div ref={container} className="absolute inset-0 overflow-hidden bg-[linear-gradient(135deg,#0b3d2e,#071f18)]" aria-hidden="true">
      {!posterFailed && <Image src={source.poster} alt="" fill sizes="100vw" priority className="object-cover object-center" onError={() => setPosterFailed(true)} />}
      {shouldPlay && <video ref={video} src={source.src} className="absolute inset-0 h-full w-full object-cover object-center" muted autoPlay loop playsInline preload="metadata" poster={source.poster} onError={() => setFailed(true)} />}
    </div>
  );
}
