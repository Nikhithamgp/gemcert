import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Staff-only areas. Certificate pages (/v/...) stay crawlable so Google
      // can read their noindex tag and keep them out of results.
      disallow: ["/admin", "/login", "/print", "/api"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
