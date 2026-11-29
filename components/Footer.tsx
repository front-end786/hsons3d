"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { SITE_CONTENT } from "@/lib/content";

export function Footer() {
  const contact = SITE_CONTENT.contact;
  const copy = SITE_CONTENT.footer;
  const [contactVisible, setContactVisible] = useState(false);
  const contactSection = useRef<HTMLElement | null>(null);

  useEffect(() => {
    contactSection.current = document.querySelector<HTMLElement>("#contact");
    if (!contactSection.current) return;
    const observer = new IntersectionObserver(([entry]) => setContactVisible(entry.isIntersecting), { threshold: 0.08 });
    observer.observe(contactSection.current);
    return () => observer.disconnect();
  }, []);

  const navigate = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    window.history.pushState(null, "", href);
    window.dispatchEvent(new CustomEvent("hsons:scroll-to", { detail: href }));
  };

  return (
    <>
      <footer className="bg-brand-green-deep px-6 py-14 text-brand-cream sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr_0.8fr]">
          <div>
            <a href="#top" onClick={navigate("#top")} className="inline-flex flex-col leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-mint"><span className="text-2xl font-extrabold tracking-[0.12em]">{SITE_CONTENT.navbar.wordmark}</span><span className="mt-2 text-sm">{SITE_CONTENT.company.tagline}</span></a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-cream/75">{copy.companyLine}</p>
            <a className="mt-5 inline-flex rounded-full border border-brand-mint/60 px-4 py-2 text-sm font-semibold text-brand-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mint" href="https://wa.me/923007226681" target="_blank" rel="noreferrer" aria-label={`${copy.whatsapp} Hsons`}>{copy.whatsapp}</a>
          </div>
          <address className="not-italic text-sm leading-7 text-brand-cream/85">
            <p><strong className="text-brand-cream">{copy.factoryLabel}</strong> {contact.factoryAddress}</p>
            <p><strong className="text-brand-cream">{copy.karachiLabel}</strong> {contact.karachiOffice}</p>
            <p><strong className="text-brand-cream">{copy.contactPersonLabel}</strong> {contact.contactPerson}</p>
            <p><strong className="text-brand-cream">{copy.phoneLabel}</strong> {contact.phones.map((phone, index) => <span key={phone}><a className="underline decoration-brand-mint/60 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-mint" href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>{index < contact.phones.length - 1 ? " · " : ""}</span>)}</p>
            <p><strong className="text-brand-cream">{copy.emailLabel}</strong> {contact.emails.map((email, index) => <span key={email}><a className="underline decoration-brand-mint/60 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-mint" href={`mailto:${email}`}>{email}</a>{index < contact.emails.length - 1 ? " · " : ""}</span>)}</p>
            <p><strong className="text-brand-cream">{copy.websiteLabel}</strong> <a className="underline decoration-brand-mint/60 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-mint" href={`https://${contact.website}`} target="_blank" rel="noreferrer">{contact.website}</a></p>
          </address>
          <nav aria-label="Footer quick links" className="flex flex-col items-start gap-3 text-sm">
            {copy.quickLinks.map((link) => <a key={link.href} href={link.href} onClick={navigate(link.href)} className="text-brand-cream/85 transition-colors hover:text-brand-mint focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-mint">{link.label}</a>)}
          </nav>
        </div>
        <div suppressHydrationWarning className="mx-auto mt-12 max-w-7xl border-t border-brand-cream/15 pt-5 text-xs text-brand-cream/65">{contact.copyright}</div>
      </footer>
      {!contactVisible && <a href="https://wa.me/923007226681" target="_blank" rel="noreferrer" aria-label={`${copy.whatsapp} Hsons`} className="fixed bottom-4 right-4 z-30 inline-flex min-h-12 items-center justify-center rounded-full bg-brand-mint px-4 text-sm font-bold text-brand-green shadow-lg ring-1 ring-brand-green/15 transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream sm:bottom-6 sm:right-6">{copy.whatsapp}</a>}
    </>
  );
}
