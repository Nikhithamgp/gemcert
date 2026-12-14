import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/** Public pages only. Customers' certificate pages are deliberately left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = siteUrl();
  return [
    { url, changeFrequency: "monthly", priority: 1 },
    { url: `${url}/navaratna`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${url}/pearls`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${url}/beads`, changeFrequency: "monthly", priority: 0.8 },
  ];
}
