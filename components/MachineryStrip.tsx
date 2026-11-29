import Image from "next/image";
import { SITE_CONTENT } from "@/lib/content";
import { CLIENT_IMAGE_MAP } from "@/lib/images";

const CONFIG = {
  tileWidth: "clamp(17rem, 27vw, 23rem)",
  tileHeight: "clamp(14rem, 22vw, 19rem)",
  marqueeDuration: "42s",
};

export function MachineryStrip({ id = "machines-strip" }: { id?: string }) {
  const items = SITE_CONTENT.machineryStrip.items.filter((item) => "imageId" in item && Boolean(item.imageId && CLIENT_IMAGE_MAP[item.imageId]));
  return (
    <section id={id} className="surface-light overflow-hidden py-20 sm:py-28" aria-labelledby="machinery-heading">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
        <h2 id="machinery-heading" className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{SITE_CONTENT.machineryStrip.heading}</h2>
      </div>
      <div className="machinery-viewport mt-10 overflow-x-auto sm:overflow-hidden">
        <div className="machinery-track flex w-max snap-x snap-mandatory gap-5 px-6 sm:animate-machinery-marquee sm:snap-none" style={{ ["--machinery-duration" as string]: CONFIG.marqueeDuration }}>
          {[0, 1].map((copy) => <div className="machinery-group flex gap-5" key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {items.map((item) => {
              const image = "imageId" in item ? CLIENT_IMAGE_MAP[item.imageId as keyof typeof CLIENT_IMAGE_MAP] : undefined;
              return <article key={`${copy}-${item.id}`} className="snap-start overflow-hidden rounded-2xl border border-brand-green/10 bg-brand-cream shadow-sm" style={{ width: CONFIG.tileWidth }}>
                <div className="relative bg-brand-green-deep" style={{ height: CONFIG.tileHeight }}>
                  {image ? <Image src={image.path} alt={image.alt} fill sizes="(max-width: 640px) 80vw, 27vw" className="object-cover" loading="lazy" /> : <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-green to-brand-green-deep px-6 text-center text-sm font-medium text-brand-cream/75">{SITE_CONTENT.machineryStrip.missingPhotoLabel}</div>}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-green-deep/70 via-transparent to-transparent" />
                </div>
                <div className="min-h-24 px-5 py-4"><h3 className="font-semibold text-brand-green">{item.caption}</h3><p className="mt-1 text-sm text-text-light-muted">{item.shortCaption}</p></div>
              </article>;
            })}
          </div>)}
        </div>
      </div>
    </section>
  );
}
