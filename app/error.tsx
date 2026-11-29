"use client";

import { SITE_CONTENT } from "@/lib/content";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-[70svh] flex-col items-center justify-center bg-brand-green-deep px-6 text-center text-brand-cream" role="alert">
      <h1 className="font-display text-4xl font-extrabold sm:text-6xl">{SITE_CONTENT.accessibility.pageErrorHeading}</h1>
      <p className="mt-4 text-brand-cream/80">{SITE_CONTENT.accessibility.pageErrorBody}</p>
      <button type="button" onClick={reset} className="mt-8 rounded-full bg-brand-mint px-6 py-3 font-semibold text-brand-green focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream">{SITE_CONTENT.accessibility.retry}</button>
    </main>
  );
}
