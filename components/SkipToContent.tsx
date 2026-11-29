"use client";

import { SITE_CONTENT } from "@/lib/content";

const CONFIG = { splashExitMs: 700 };

export function SkipToContent() {
  return (
    <a
      href="#main-content"
      onClick={(event) => {
        event.preventDefault();
        window.history.pushState(null, "", "#main-content");
        window.dispatchEvent(new Event("hsons:skip-splash"));
        window.setTimeout(() => {
          const main = document.getElementById("main-content");
          main?.focus({ preventScroll: false });
        }, CONFIG.splashExitMs);
      }}
      className="skip-to-content fixed left-4 top-4 z-[120] -translate-y-24 rounded-full bg-brand-mint px-5 py-3 font-semibold text-brand-green focus:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream"
    >
      {SITE_CONTENT.accessibility.skipToContent}
    </a>
  );
}
