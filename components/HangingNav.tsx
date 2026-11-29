"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { SITE_CONTENT } from "@/lib/content";
import { gsap } from "@/lib/gsap";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { isMuted, playClick, playNote, setMuted, subscribeMuted } from "@/lib/sound";

const CONFIG = {
  noteDebounceMs: 120,
  tapNavigateDelayMs: 160,
  swayEase: "sine.inOut",
  hoverEase: "elastic.out(1, 0.42)",
  settleEase: "power2.out",
  focusRing: "0 0 0 3px #7FE3B3",
  tags: [
    { width: 42, height: 112, string: 20, tilt: -2.2, sway: 4.2, period: 3.2, phase: 0.1, swing: 12, noteIndex: 0 },
    { width: 44, height: 126, string: 12, tilt: 1.6, sway: 4.8, period: 3.8, phase: 0.45, swing: -11, noteIndex: 1 },
    { width: 42, height: 118, string: 24, tilt: -1.1, sway: 3.8, period: 3.5, phase: 0.8, swing: 13, noteIndex: 2 },
    { width: 46, height: 138, string: 16, tilt: 2.4, sway: 4.4, period: 4.1, phase: 0.2, swing: -12, noteIndex: 3 },
    { width: 42, height: 104, string: 27, tilt: -2.5, sway: 3.6, period: 3.4, phase: 0.6, swing: 11, noteIndex: 4 },
    { width: 44, height: 120, string: 14, tilt: 1.2, sway: 4.6, period: 3.9, phase: 0.95, swing: -13, noteIndex: 5 },
  ],
};

const subscribeClientPortal = () => () => undefined;
const getClientPortalSnapshot = () => typeof document !== "undefined";
const getServerPortalSnapshot = () => false;

type NavigationItem = (typeof SITE_CONTENT.opening.navigation)[number];

function createIdleSway(element: HTMLElement, index: number) {
  const tune = CONFIG.tags[index];
  return gsap.timeline({ repeat: -1, delay: tune.phase })
    .to(element, { rotation: tune.sway, duration: tune.period * 0.22, ease: "power2.out", transformOrigin: "50% 0%" })
    .to(element, { rotation: -tune.sway * 0.52, duration: tune.period * 0.3, ease: CONFIG.swayEase })
    .to(element, { rotation: tune.sway * 0.2, duration: tune.period * 0.2, ease: "power2.out" })
    .to(element, { rotation: 0, duration: tune.period * 0.28, ease: "power2.out" });
}

export function SoundToggle() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false);

  const toggle = () => {
    setMuted(!muted);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={!muted}
      aria-label={muted ? SITE_CONTENT.navbar.soundOff : SITE_CONTENT.navbar.soundOn}
      className="relative z-[62] inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-cream/35 bg-brand-green-deep/35 text-brand-cream transition-colors hover:border-brand-mint hover:text-brand-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mint"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
        {muted ? <path d="m17 9 5 6m0-6-5 6" /> : <><path d="M16 9.5a4 4 0 0 1 0 5" /><path d="M18.5 7a7.5 7.5 0 0 1 0 10" /></>}
      </svg>
      <span className="sr-only">{muted ? SITE_CONTENT.navbar.soundOff : SITE_CONTENT.navbar.soundOn}</span>
    </button>
  );
}

export function HangingNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>(SITE_CONTENT.opening.navigation[0].href);
  const root = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const noteTimer = useRef<number | null>(null);
  const navigationTimer = useRef<number | null>(null);
  const idleTimelines = useRef(new Map<HTMLElement, gsap.core.Timeline>());
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const canHover = useMediaQuery("(hover: hover)");
  const portalReady = useSyncExternalStore(subscribeClientPortal, getClientPortalSnapshot, getServerPortalSnapshot);
  const navigation = SITE_CONTENT.opening.navigation;

  const closeMenu = () => {
    if (navigationTimer.current !== null) {
      window.clearTimeout(navigationTimer.current);
      navigationTimer.current = null;
    }
    setMenuOpen(false);
    menuButton.current?.focus();
  };

  useEffect(() => {
    const sections = navigation
      .map((item) => document.querySelector<HTMLElement>(item.href))
      .filter((section): section is HTMLElement => Boolean(section));
    if (!sections.length) return;
    const observer = new IntersectionObserver(() => {
      const midpoint = window.innerHeight * 0.44;
      const candidate = sections
        .map((section) => ({ section, rect: section.getBoundingClientRect() }))
        .filter(({ rect }) => rect.top <= midpoint && rect.bottom >= midpoint)
        .sort((first, second) => Math.abs(first.rect.top - midpoint) - Math.abs(second.rect.top - midpoint))[0];
      if (candidate) setActiveHref(`#${candidate.section.id}`);
    }, { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.1, 0.3, 0.6] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [navigation]);

  useEffect(() => {
    const rootElement = root.current;
    if (!rootElement || reducedMotion) return;
    const idleTimelineMap = idleTimelines.current;
    const tagElements = [rootElement, overlay.current].flatMap((container) => container ? [...container.querySelectorAll<HTMLElement>("[data-hanging-tag]")] : []);
    const tags = tagElements;
    gsap.killTweensOf(tags);
    const context = gsap.context(() => {
      tagElements.forEach((element) => {
        if (!element.getClientRects().length || getComputedStyle(element).visibility === "hidden") return;
        const index = Number(element.dataset.hangingTag);
        const tune = CONFIG.tags[index];
        if (!tune) return;
        gsap.set(element, { rotation: 0, y: 0 });
        idleTimelineMap.set(element, createIdleSway(element, index));
      });
    });
    return () => {
      idleTimelineMap.forEach((timeline) => timeline.kill());
      idleTimelineMap.clear();
      context.revert();
      gsap.killTweensOf(tagElements);
      gsap.set(tagElements, { rotation: 0, y: 0 });
    };
  }, [menuOpen, reducedMotion]);

  useEffect(() => () => {
    if (noteTimer.current !== null) window.clearTimeout(noteTimer.current);
    if (navigationTimer.current !== null) window.clearTimeout(navigationTimer.current);
    const elements = [root.current, overlay.current].flatMap((container) => container ? [...container.querySelectorAll("[data-hanging-tag]")] : []);
    idleTimelines.current.forEach((timeline) => timeline.kill());
    idleTimelines.current.clear();
    gsap.killTweensOf(elements);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () => overlay.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [];
    focusable()[0]?.focus();
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const scheduleNote = (index: number) => {
    if (noteTimer.current !== null) window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => {
      playNote(CONFIG.tags[index].noteIndex);
      noteTimer.current = null;
    }, CONFIG.noteDebounceMs);
  };

  const startIdleSway = (element: HTMLElement, index: number) => {
    if (reducedMotion) return;
    idleTimelines.current.set(element, createIdleSway(element, index));
  };

  const swingTag = (element: HTMLElement, index: number, active: boolean) => {
    if (reducedMotion) return;
    const tune = CONFIG.tags[index];
    idleTimelines.current.get(element)?.kill();
    idleTimelines.current.delete(element);
    gsap.killTweensOf(element);
    gsap.to(element, {
      rotation: active ? tune.swing : 0,
      y: active ? -4 : 0,
      duration: active ? 0.38 : 0.25,
      ease: active ? CONFIG.hoverEase : CONFIG.settleEase,
      overwrite: true,
      onComplete: () => { if (!active) startIdleSway(element, index); },
    });
  };

  const highlight = (element: HTMLElement, index: number, shouldPlayNote: boolean) => {
    const hanger = element.parentElement ?? element;
    swingTag(hanger, index, true);
    if (shouldPlayNote) scheduleNote(index);
  };

  const navigate = (item: NavigationItem, index: number, event: MouseEvent<HTMLAnchorElement>, mobile: boolean) => {
    event.preventDefault();
    if (noteTimer.current !== null) {
      window.clearTimeout(noteTimer.current);
      noteTimer.current = null;
    }
    if (canHover) playClick();
    else playNote(CONFIG.tags[index].noteIndex);
    swingTag(event.currentTarget.parentElement ?? event.currentTarget, index, true);
    const completeNavigation = () => {
      setActiveHref(item.href);
      if (mobile) closeMenu();
      window.history.pushState(null, "", item.href);
      window.dispatchEvent(new CustomEvent("hsons:scroll-to", { detail: item.href }));
      navigationTimer.current = null;
    };
    if (mobile) navigationTimer.current = window.setTimeout(completeNavigation, CONFIG.tapNavigateDelayMs);
    else completeNavigation();
  };

  const tag = (item: NavigationItem, index: number, mobile = false) => {
    const tune = CONFIG.tags[index];
    return (
      <div key={`${mobile ? "mobile-" : ""}${item.href}`} data-hanging-tag={index} className="flex flex-col items-center" style={{ transformOrigin: "50% 0%" }}>
        <span className="w-px bg-brand-cream/80" style={{ height: mobile ? `${Math.min(tune.string, 14)}px` : `${tune.string}px` }} aria-hidden="true" />
        <a
          href={item.href}
          tabIndex={mobile && !menuOpen ? -1 : undefined}
          aria-current={activeHref === item.href ? "location" : undefined}
          onPointerEnter={(event) => canHover && highlight(event.currentTarget, index, true)}
          onPointerLeave={(event) => swingTag(event.currentTarget.parentElement ?? event.currentTarget, index, false)}
          onFocus={(event) => highlight(event.currentTarget, index, canHover || event.currentTarget.matches(":focus-visible"))}
          onBlur={(event) => swingTag(event.currentTarget.parentElement ?? event.currentTarget, index, false)}
          onClick={(event) => navigate(item, index, event, mobile)}
          className={`hanging-label-tag inline-flex items-center justify-center rounded-xl border px-1.5 text-center font-display text-[11px] font-extrabold uppercase leading-tight tracking-[0.12em] text-brand-green shadow-lg transition-[background-color,border-color,color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mint ${activeHref === item.href ? "border-brand-mint bg-brand-mint text-brand-green" : "border-white/90 bg-[#fffefa] hover:border-brand-mint hover:bg-brand-cream focus-visible:bg-brand-cream"}`}
          style={{ width: `${tune.width}px`, height: `${tune.height}px`, writingMode: "vertical-rl", rotate: `${tune.tilt}deg`, transformOrigin: "50% 0%", boxShadow: activeHref === item.href ? CONFIG.focusRing : undefined }}
        >
          {item.label}
        </a>
      </div>
    );
  };

  return (
    <>
      <div ref={root} className="contents">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[55] h-20">
          <nav aria-label={SITE_CONTENT.accessibility.navigationLinksLabel} className="pointer-events-none absolute left-1/2 top-0 hidden -translate-x-1/2 items-start gap-2 md:flex">
            {navigation.map((item, index) => <div className="pointer-events-auto" key={item.href}>{tag(item, index)}</div>)}
          </nav>
          <button
            ref={menuButton}
            type="button"
            className="pointer-events-auto absolute right-[3.35rem] top-1/2 z-[66] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-brand-cream/35 bg-brand-green-deep/45 text-brand-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-mint md:hidden"
            aria-label={menuOpen ? SITE_CONTENT.accessibility.closeMenu : SITE_CONTENT.accessibility.openMenu}
            aria-expanded={menuOpen}
            aria-controls="hanging-mobile-navigation"
            onClick={() => menuOpen ? closeMenu() : setMenuOpen(true)}
          >
            <span className="sr-only">{menuOpen ? SITE_CONTENT.accessibility.closeMenu : SITE_CONTENT.accessibility.openMenu}</span>
            <span className="flex w-5 flex-col gap-1.5" aria-hidden="true"><span className={`h-px w-full bg-current transition-transform ${menuOpen ? "translate-y-1 rotate-45" : ""}`} /><span className={`h-px w-full bg-current transition-transform ${menuOpen ? "-translate-y-1.5 -rotate-45" : ""}`} /></span>
          </button>
        </div>
      </div>
      {portalReady && createPortal(<div
        ref={overlay}
        id="hanging-mobile-navigation"
        data-lenis-prevent
        className={`fixed inset-0 z-[60] overflow-x-clip overflow-y-auto bg-brand-green px-1 pb-8 pt-24 text-brand-cream transition-[opacity,visibility] duration-300 md:hidden ${menuOpen ? "visible opacity-100" : "invisible opacity-0"}`}
        aria-hidden={!menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label={SITE_CONTENT.accessibility.menuLabel}
        >
        <button type="button" tabIndex={menuOpen ? 0 : -1} onClick={closeMenu} className="absolute right-4 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-brand-cream/35 text-2xl text-brand-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-mint" aria-label={SITE_CONTENT.accessibility.closeMenu}>×</button>
        <nav aria-label={SITE_CONTENT.accessibility.menuLabel} className="mx-auto flex max-w-full items-start justify-center gap-0">
          {navigation.map((item, index) => tag(item, index, true))}
        </nav>
        <a
          href={SITE_CONTENT.hero2.primaryCta.href}
          tabIndex={menuOpen ? 0 : -1}
          onClick={(event) => {
            event.preventDefault();
            closeMenu();
            window.history.pushState(null, "", SITE_CONTENT.hero2.primaryCta.href);
            window.dispatchEvent(new CustomEvent("hsons:scroll-to", { detail: SITE_CONTENT.hero2.primaryCta.href }));
          }}
          className="mx-auto mt-12 flex min-h-12 max-w-xs items-center justify-center rounded-full bg-brand-mint px-6 py-3 text-sm font-semibold text-brand-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream"
        >{SITE_CONTENT.navbar.sampleCta}</a>
      </div>, document.body)}
    </>
  );
}
