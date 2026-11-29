import { Splash } from "@/components/Splash";
import { Navbar } from "@/components/Navbar";
import { OpeningSequence } from "@/components/OpeningSequence";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { ImmersiveScroll } from "@/components/ImmersiveScroll";
import { Labels } from "@/components/Labels";
import { Quality } from "@/components/Quality";
import { Certifications } from "@/components/Certifications";
import { MachinerySection } from "@/components/MachinerySection";
import { Brands } from "@/components/Brands";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Footer } from "@/components/Footer";
import { SkipToContent } from "@/components/SkipToContent";
import { SITE_CONTENT } from "@/lib/content";

const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL || `https://${SITE_CONTENT.contact.website}`).origin;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_CONTENT.company.name,
      url: SITE_URL,
      foundingDate: String(SITE_CONTENT.company.established),
      address: [
        { "@type": "PostalAddress", streetAddress: SITE_CONTENT.contact.factoryAddress, addressLocality: SITE_CONTENT.company.city, addressCountry: "PK" },
        { "@type": "PostalAddress", streetAddress: SITE_CONTENT.contact.karachiOffice, addressLocality: "Karachi", addressCountry: "PK" },
      ],
      contactPoint: [{ "@type": "ContactPoint", name: SITE_CONTENT.contact.contactPerson, telephone: SITE_CONTENT.contact.phones, email: SITE_CONTENT.contact.emails }],
    },
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#localbusiness`,
      name: SITE_CONTENT.company.name,
      url: SITE_URL,
      foundingDate: String(SITE_CONTENT.company.established),
      telephone: SITE_CONTENT.contact.phones,
      email: SITE_CONTENT.contact.emails,
      address: { "@type": "PostalAddress", streetAddress: SITE_CONTENT.contact.factoryAddress, addressLocality: SITE_CONTENT.company.city, addressCountry: "PK" },
    },
  ],
};

export default function Home() {
  return (
    <>
    <SkipToContent />
    <main id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <span id="top" aria-hidden="true" className="absolute" />
      <Splash />
      <Navbar />
      <OpeningSequence />
      <MachinerySection />
      <Hero />
      <Intro />
      <ImmersiveScroll />
      <Labels />
      <Quality />
      <Certifications />
      <Brands />
      <EnquiryForm />
      <Footer />
    </main>
    </>
  );
}
