/**
 * Shop details and marketing content for the public website.
 *
 * Name, address and phone are also stored in Lab settings (editable in /admin/settings);
 * the values here seed those settings on first run and fill in things settings
 * do not hold (hours, WhatsApp, categories).
 */

export const SHOP = {
  name: "Sri Laxmi Narasimha Gems & Jewellery",
  shortName: "Sri Laxmi Narasimha",
  tagline: "Gems & Jewellery",
  addressLines: ["9-9-28, Vishwa Karma Street", "Near Classic Snooker Parlour, Sherpura", "Warangal, Telangana 506002"],
  addressOneLine: "9-9-28, Vishwa Karma St, near Classic Snooker Parlour, Sherpura, Warangal, Telangana 506002",
  phoneDisplay: "+91 88977 58822",
  phoneTel: "+918897758822",
  whatsapp: "918897758822",
  hoursShort: "Mon–Sat, 9 AM – 10 PM",
  hoursLong: "Monday – Saturday, 9:00 AM – 10:00 PM",
  closedNote: "Closed on Sunday",
  mapsQuery: "9-9-28 Vishwa Karma St, Sherpura, Warangal, Telangana 506002",
  /** Shown in the footer only once filled in. */
  gstin: null as string | null,
  exchangePolicy:
    "Exchange and buy-back terms are explained at the time of purchase and printed on your bill. Please ask our staff for details.",
  certificatePrefix: "SLN",
} as const;

export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOP.mapsQuery)}`;
export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(SHOP.mapsQuery)}&output=embed`;

export function whatsappLink(message?: string) {
  return `https://wa.me/${SHOP.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export type CategoryIcon =
  | { kind: "gem"; color: string; edge?: string }
  | { kind: "pearls" }
  | { kind: "beads" }
  | { kind: "ring" }
  | { kind: "rudraksha" }
  | { kind: "karungali" }
  | { kind: "gift" };

/** `href` sends the card to its own page; without it the card opens a WhatsApp enquiry. */
// `image`: optional photo path under /public (e.g. "/categories/pearls.jpg").
// When set, the photo replaces the drawn icon on the home page card. Use a
// landscape photo, roughly 3:2 (e.g. 1200×800), under ~300 KB.
export const CATEGORIES: { name: string; blurb: string; icon: CategoryIcon; href?: string; image?: string }[] = [
  { name: "Navaratna", image: "/categories/navaratna.jpg", blurb: "All nine stones, sold singly or as matched sets for rings and pendants.", icon: { kind: "gem", color: "#D4931F" }, href: "/navaratna" },
  { name: "Pearls", image: "/categories/pearls.jpg", blurb: "Natural and cultured pearls, loose or strung, with origin and type stated.", icon: { kind: "pearls" }, href: "/pearls" },
  { name: "Gold Jewellery", image: "/categories/gold-jewellery.jpg", blurb: "Hallmarked gold rings, pendants and chains, and stone settings made to order.", icon: { kind: "ring" } },
  { name: "CZ Stones", image: "/categories/cz-stones.jpg", blurb: "Cubic zirconia in all cuts, sizes and colours, clearly sold as CZ.", icon: { kind: "gem", color: "#DCE8F4", edge: "#8FA6BE" } },
  { name: "Moissanites", image: "/categories/moissanites.jpg", blurb: "Brilliant lab-created moissanite, a diamond alternative, stated as such.", icon: { kind: "gem", color: "#CFEFEA", edge: "#6FAFA6" } },
  { name: "Beads", image: "/categories/beads.jpg", blurb: "Gemstone and crystal beads, loose or strung into malas and bracelets.", icon: { kind: "beads" } },
  { name: "Rudraksha", image: "/categories/rudraksha.jpg", blurb: "Genuine rudraksha beads by mukhi, malas and bracelets, with origin stated.", icon: { kind: "rudraksha" } },
  { name: "Karungali", image: "/categories/karungali.jpg", blurb: "Original karungali (ebony) malas, bracelets and pendants.", icon: { kind: "karungali" } },
  { name: "Gifting Items", image: "/categories/gifting-items.jpg", blurb: "Spiritual and gemstone gifts for festivals, weddings and special occasions.", icon: { kind: "gift" } },
];

export const NAVARATNA: { name: string; local: string; graha: string; color: string; edge?: string; blurb: string; image?: string }[] = [
  { name: "Ruby", image: "/navaratna/ruby.jpg", local: "Manikya", graha: "Sun", color: "#C0213A", blurb: "Deep red corundum, prized for rich colour and clarity. Natural or heated, always stated." },
  { name: "Pearl", image: "/navaratna/pearl.jpg", local: "Moti", graha: "Moon", color: "#F7F1E6", edge: "#CDBBA2", blurb: "Soft white lustre. Natural and cultured pearls, with the type clearly stated." },
  { name: "Red Coral", image: "/navaratna/red-coral.jpg", local: "Moonga", graha: "Mars", color: "#E0573A", blurb: "Organic coral in red to orange-red shades, shaped as ovals, triangles and beads." },
  { name: "Emerald", image: "/navaratna/emerald.jpg", local: "Panna", graha: "Mercury", color: "#1F8A5B", blurb: "Green beryl, valued for an even, vivid colour. Any oiling or treatment disclosed." },
  { name: "Yellow Sapphire", image: "/navaratna/yellow-sapphire.jpg", local: "Pukhraj", graha: "Jupiter", color: "#E3B320", blurb: "Golden-yellow corundum from light lemon to deep canary, in a range of sizes." },
  { name: "Diamond", image: "/navaratna/diamond.jpg", local: "Heera", graha: "Venus", color: "#E6EEF5", edge: "#A9B8C6", blurb: "Natural diamonds graded for cut, colour and clarity, with carat weight on the bill." },
  { name: "Blue Sapphire", image: "/navaratna/blue-sapphire.jpg", local: "Neelam", graha: "Saturn", color: "#24439A", blurb: "Blue corundum from cornflower to royal blue. Origin and treatment stated." },
  { name: "Hessonite", image: "/navaratna/hessonite.jpg", local: "Gomed", graha: "Rahu", color: "#C46A1E", blurb: "Honey to cinnamon-brown garnet with a warm glow, clean and well cut." },
  { name: "Cat's Eye", image: "/navaratna/cats-eye.jpg", local: "Vaidurya", graha: "Ketu", color: "#A7A05A", blurb: "Chrysoberyl showing a sharp band of light that moves across the stone." },
];

// Pearls shown on /pearls. Each entry is one section: heading, description and
// its photos (paths under /public). Portrait 3:4 photos, ~900×1200, under ~250 KB.
export const PEARLS: { name: string; blurb: string; images: string[] }[] = [
  {
    name: "Swarovski Pearls",
    blurb:
      "Swarovski pearls are crafted with a crystal core and a fine pearlescent coating, giving each one a smooth, luminous surface and a soft, natural-looking glow. Every pearl is carefully matched for size, colour and lustre, so strands, earrings and bridal pieces look even and refined. Durable and easy to care for, they keep their sheen for years of wear.",
    images: ["/pearls/swarovski-1.jpg", "/pearls/swarovski-2.jpg"],
  },
];
