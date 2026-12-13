import { SHOP } from "@/lib/site";

/**
 * The site's public address, used for the sitemap, robots.txt, canonical links
 * and share previews. Set PUBLIC_BASE_URL to the real domain in production,
 * e.g. https://www.example.in (no trailing slash).
 */
export function siteUrl(): string {
  const raw = process.env.PUBLIC_BASE_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

/** schema.org LocalBusiness data for the home page, so Google can read address, phone and hours. */
export function localBusinessJsonLd() {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    "@id": `${url}/#store`,
    name: SHOP.name,
    url,
    logo: `${url}/logo.png`,
    image: `${url}/logo.png`,
    telephone: SHOP.phoneTel,
    address: {
      "@type": "PostalAddress",
      streetAddress: "9-9-28, Vishwa Karma Street, near Classic Snooker Parlour, Sherpura",
      addressLocality: "Warangal",
      addressRegion: "Telangana",
      postalCode: "506002",
      addressCountry: "IN",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "22:00",
      },
    ],
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOP.mapsQuery)}`,
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so it cannot close the tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
