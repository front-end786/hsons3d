"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { HangingNav, SoundToggle } from "@/components/HangingNav";
import { SITE_CONTENT } from "@/lib/content";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const CONFIG = {
  triggerStart: "top bottom",
};

export function Navbar() {
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const machinery = document.querySelector<HTMLElement>("#machinery");
    if (!bar.current || !machinery) return;
    const context = gsap.context(() => {
      ScrollTrigger.create({
        trigger: machinery,
        start: CONFIG.triggerStart,
        onEnter: () => bar.current?.classList.add("navbar-scrolled"),
        onLeaveBack: () => bar.current?.classList.remove("navbar-scrolled"),
      });
    }, bar);
    return () => context.revert();
  }, []);

  useEffect(() => {
    const syncSplashVisibility = () => {
      if (bar.current) {
        bar.current.style.visibility = document.querySelector('[aria-label="Hsons introduction"]') ? "hidden" : "visible";
      }
    };
    syncSplashVisibility();
    const observer = new MutationObserver(syncSplashVisibility);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const navigateToSample = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const href = SITE_CONTENT.hero2.primaryCta.href;
    window.history.pushState(null, "", href);
    window.dispatchEvent(new CustomEvent("hsons:scroll-to", { detail: href }));
  };

  return (
    <header ref={bar} className="site-navbar fixed inset-x-0 top-0 z-50 text-brand-cream">
      <nav aria-label={SITE_CONTENT.accessibility.mainNavigationLabel} className="relative mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <a href="#top" onClick={(event) => {
          event.preventDefault();
          window.history.pushState(null, "", "#top");
          window.dispatchEvent(new CustomEvent("hsons:scroll-to", { detail: "#top" }));
        }} className="relative z-[61] flex flex-col leading-none text-brand-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-mint">
          <span className="text-xl font-extrabold tracking-[0.12em]">{SITE_CONTENT.navbar.wordmark}</span>
          <span className="mt-1 text-[10px] tracking-wide text-brand-cream/75">{SITE_CONTENT.navbar.descriptor}</span>
        </a>
        <HangingNav />
        <div className="relative z-[62] ml-auto flex items-center gap-2">
          <a href={SITE_CONTENT.hero2.primaryCta.href} onClick={navigateToSample} className="hidden rounded-full bg-brand-mint px-4 py-2.5 text-xs font-semibold text-brand-green transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream md:inline-flex lg:px-5 lg:text-sm">{SITE_CONTENT.navbar.sampleCta}</a>
          <SoundToggle />
        </div>
      </nav>
    </header>
  );
}
