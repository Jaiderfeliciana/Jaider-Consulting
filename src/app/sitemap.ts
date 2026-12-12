import type { MetadataRoute } from "next";
import { servicePages } from "@/content/servicePages";

// lastModified is the date of the deploy that built the sitemap.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: "https://jaiderfeliciana.com/", lastModified, changeFrequency: "monthly", priority: 1 },
    ...servicePages.map((p) => ({ url: `https://jaiderfeliciana.com/${p.slug}`, lastModified, changeFrequency: "monthly" as const, priority: 0.9 })),
    { url: "https://jaiderfeliciana.com/book", lastModified, changeFrequency: "monthly", priority: 0.8 },
  ];
}
