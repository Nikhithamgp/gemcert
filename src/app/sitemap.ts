import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { visibleCategorySlugs, visibleSectionPaths } from "@/lib/catalogue/queries";

// Categories are added and hidden in the admin, so build the list per request
// (sitemaps are otherwise generated once at build time).
export const dynamic = "force-dynamic";

/** Public pages only. Customers' certificate pages are deliberately left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = siteUrl();
  const [slugs, sections] = await Promise.all([
    visibleCategorySlugs().catch(() => [] as string[]),
    visibleSectionPaths().catch(() => [] as string[]),
  ]);
  return [
    { url, changeFrequency: "monthly", priority: 1 },
    ...slugs.map((slug) => ({ url: `${url}/${slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...sections.map((path) => ({ url: `${url}/${path}`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
