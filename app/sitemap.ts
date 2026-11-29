import type { MetadataRoute } from "next";

const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.hsonslabel.com").origin;

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, lastModified: new Date(), changeFrequency: "yearly", priority: 1 }];
}
