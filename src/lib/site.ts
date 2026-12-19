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

// ── Original built-in catalogue ─────────────────────────────────────────────
// The website no longer reads CATEGORIES, NAVARATNA, PEARL_* or BEAD_* below.
// The catalogue now lives in the database and is edited at /admin/catalogue.
// These lists are only read once, by scripts/import-catalogue.ts, to copy the
// original content in; editing them here changes nothing on the website.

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
  { name: "Beads", image: "/categories/beads.jpg", blurb: "Gemstone and crystal beads, loose or strung into malas and bracelets.", icon: { kind: "beads" }, href: "/beads" },
  { name: "Rudraksha", image: "/categories/rudraksha.jpg", blurb: "Genuine rudraksha beads by mukhi, malas and bracelets, with origin stated.", icon: { kind: "rudraksha" } },
  { name: "Karungali", image: "/categories/karungali.jpg", blurb: "Original karungali (ebony) malas, bracelets and pendants.", icon: { kind: "karungali" } },
  { name: "Gifting Items", image: "/categories/gifting-items.jpg", blurb: "Spiritual and gemstone gifts for festivals, weddings and special occasions.", icon: { kind: "gift" } },
];

export const NAVARATNA: { name: string; local: string; graha: string; color: string; edge?: string; blurb: string; image?: string; cover?: string }[] = [
  { name: "Ruby", image: "/navaratna/ruby.jpg", cover: "/navaratna/ruby-set.jpg", local: "Manikya", graha: "Sun", color: "#C0213A", blurb: "Deep red corundum, prized for rich colour and clarity. Natural or heated, always stated." },
  { name: "Pearl", image: "/navaratna/pearl.jpg", cover: "/navaratna/pearl-set.jpg", local: "Moti", graha: "Moon", color: "#F7F1E6", edge: "#CDBBA2", blurb: "Soft white lustre. Natural and cultured pearls, with the type clearly stated." },
  { name: "Red Coral", image: "/navaratna/red-coral.jpg", cover: "/navaratna/red-coral-set.jpg", local: "Moonga", graha: "Mars", color: "#E0573A", blurb: "Organic coral in red to orange-red shades, shaped as ovals, triangles and beads." },
  { name: "Emerald", image: "/navaratna/emerald.jpg", cover: "/navaratna/emerald-set.jpg", local: "Panna", graha: "Mercury", color: "#1F8A5B", blurb: "Green beryl, valued for an even, vivid colour. Any oiling or treatment disclosed." },
  { name: "Yellow Sapphire", image: "/navaratna/yellow-sapphire.jpg", cover: "/navaratna/yellow-sapphire-set.jpg", local: "Pukhraj", graha: "Jupiter", color: "#E3B320", blurb: "Golden-yellow corundum from light lemon to deep canary, in a range of sizes." },
  { name: "Diamond", image: "/navaratna/diamond.jpg", cover: "/navaratna/diamond-set.jpg", local: "Heera", graha: "Venus", color: "#E6EEF5", edge: "#A9B8C6", blurb: "Natural diamonds graded for cut, colour and clarity, with carat weight on the bill." },
  { name: "Blue Sapphire", image: "/navaratna/blue-sapphire.jpg", cover: "/navaratna/blue-sapphire-set.jpg", local: "Neelam", graha: "Saturn", color: "#24439A", blurb: "Blue corundum from cornflower to royal blue. Origin and treatment stated." },
  { name: "Hessonite", image: "/navaratna/hessonite.jpg", cover: "/navaratna/hessonite-set.jpg", local: "Gomed", graha: "Rahu", color: "#C46A1E", blurb: "Honey to cinnamon-brown garnet with a warm glow, clean and well cut." },
  { name: "Cat's Eye", image: "/navaratna/cats-eye.jpg", cover: "/navaratna/cats-eye-set.jpg", local: "Vaidurya", graha: "Ketu", color: "#A7A05A", blurb: "Chrysoberyl showing a sharp band of light that moves across the stone." },
];

// Pearls shown on /pearls.
//
// PEARL_TYPES: the kinds of pearl the shop stocks. A filter button appears for a
// type only once it has at least one item below; its blurb shows when that
// filter is picked.
export const PEARL_TYPES: { name: string; blurb: string }[] = [
  { name: "Basra", blurb: "Rare natural pearls from the Persian Gulf, prized for their soft, warm lustre." },
  { name: "South Sea", blurb: "Large, lustrous pearls in white, silver and golden tones." },
  { name: "Freshwater", blurb: "Versatile pearls in many shapes and soft colours, ideal for strands and everyday wear." },
  {
    name: "Swarovski",
    blurb:
      "Crafted with a crystal core and a fine pearlescent coating for a smooth, luminous surface. Carefully matched for size, colour and lustre, so strands, earrings and bridal pieces look even and refined.",
  },
];

// PEARL_ITEMS: one card each on /pearls. `type` must match a PEARL_TYPES name.
// Photos go under /public/pearls: portrait 3:4, 900×1200, under ~250 KB; the
// first is shown on the card, and with more than one, buttons switch between
// them. Leave out
// any detail the shop doesn't want online; price defaults to "Price on request".
export type CatalogueItem = {
  type: string;
  name: string;
  /** e.g. "8 mm", "6–7 mm" */
  size?: string;
  /** e.g. "Round", "Baroque" */
  shape?: string;
  /** e.g. "Loose", "Strand", "Set in gold" */
  form?: string;
  price?: string;
  images?: string[];
  /** Extra "Label: value" lines on the card, e.g. Origin, Ruling planet. */
  details?: { label: string; value: string }[];
};

export const PEARL_ITEMS: CatalogueItem[] = [
  { type: "Basra", name: "Basra Pearls", shape: "Round", form: "Loose", images: ["/pearls/basra-loose.jpg"] },
  {
    type: "South Sea",
    name: "South Sea Pearls",
    shape: "Round",
    form: "Loose",
    images: ["/pearls/south-sea-round-loose.jpg"],
  },
  {
    type: "South Sea",
    name: "South Sea Pearls",
    shape: "Round",
    form: "Loose",
    images: ["/pearls/south-sea-round-loose-2.jpg"],
  },
  {
    type: "South Sea",
    name: "South Sea Pearls",
    shape: "Round",
    form: "Loose",
    images: ["/pearls/south-sea-round-loose-3.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "4.5 mm",
    shape: "Rice / oval",
    form: "Strand",
    images: ["/pearls/freshwater-rice-strand-1.jpg", "/pearls/freshwater-rice-strand-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "3 mm",
    shape: "Round",
    form: "Strand / Loose",
    images: ["/pearls/freshwater-round-strand-1.jpg", "/pearls/freshwater-round-strand-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "5 mm",
    shape: "Rice / oval",
    form: "Strand",
    images: ["/pearls/freshwater-rice-strand-5mm-1.jpg", "/pearls/freshwater-rice-strand-5mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "2.5 mm",
    shape: "Rice / oval",
    form: "Strand",
    images: ["/pearls/freshwater-rice-strand-2-5mm-1.jpg", "/pearls/freshwater-rice-strand-2-5mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "3.5 mm",
    shape: "Rice / oval",
    form: "Strand",
    images: ["/pearls/freshwater-rice-strand-3-5mm-1.jpg", "/pearls/freshwater-rice-strand-3-5mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "2.25 mm",
    shape: "Rice / oval",
    form: "Strand",
    images: ["/pearls/freshwater-rice-strand-2-25mm-1.jpg", "/pearls/freshwater-rice-strand-2-25mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "3 mm",
    shape: "Rice / oval",
    form: "Strand",
    images: ["/pearls/freshwater-rice-strand-3mm-1.jpg", "/pearls/freshwater-rice-strand-3mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "4 mm",
    shape: "Rice / oval",
    form: "Strand",
    images: ["/pearls/freshwater-rice-strand-4mm-1.jpg", "/pearls/freshwater-rice-strand-4mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "5.5 mm",
    shape: "Rice / oval",
    form: "Strand",
    images: ["/pearls/freshwater-rice-strand-5-5mm-1.jpg", "/pearls/freshwater-rice-strand-5-5mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Naturally Formed Fancy Pearls",
    shape: "Free-form (baroque)",
    form: "Loose",
    images: ["/pearls/freshwater-fancy-1.jpg", "/pearls/freshwater-fancy-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearls",
    shape: "Round",
    form: "Loose",
    images: ["/pearls/freshwater-round-1.jpg", "/pearls/freshwater-round-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "2 mm",
    shape: "Round",
    form: "Strand",
    images: ["/pearls/freshwater-round-strand-2mm.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "2.5 mm",
    shape: "Round",
    form: "Strand",
    images: ["/pearls/freshwater-round-strand-2-5mm-1.jpg", "/pearls/freshwater-round-strand-2-5mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "3.5 mm",
    shape: "Round",
    form: "Strand",
    images: ["/pearls/freshwater-round-strand-3-5mm-1.jpg", "/pearls/freshwater-round-strand-3-5mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Freshwater Pearl Strand",
    size: "5.5 mm",
    shape: "Round",
    form: "Strand",
    images: ["/pearls/freshwater-round-strand-5-5mm-1.jpg", "/pearls/freshwater-round-strand-5-5mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Button Pearls",
    shape: "Button",
    form: "Loose",
    images: ["/pearls/freshwater-button-loose.jpg"],
  },
  {
    type: "Freshwater",
    name: "Button Pearls",
    size: "8.5 mm",
    shape: "Button",
    form: "Loose",
    images: ["/pearls/freshwater-button-8-5mm.jpg"],
  },
  {
    type: "Freshwater",
    name: "Button Pearls",
    size: "2.5 mm",
    shape: "Button",
    form: "Loose",
    images: ["/pearls/freshwater-button-2-5mm.jpg"],
  },
  {
    type: "Freshwater",
    name: "Button Pearls",
    size: "3 mm",
    shape: "Button",
    form: "Loose",
    images: ["/pearls/freshwater-button-3mm-1.jpg", "/pearls/freshwater-button-3mm-2.jpg"],
  },
  {
    type: "Freshwater",
    name: "Button Pearls",
    size: "5 mm",
    shape: "Button",
    form: "Loose",
    images: ["/pearls/freshwater-button-5mm.jpg"],
  },
  {
    type: "Swarovski",
    name: "Swarovski Pearls",
    shape: "Round",
    form: "Loose",
    images: ["/pearls/swarovski-round-loose.jpg"],
  },
  { type: "Swarovski", name: "White Swarovski Pearls", shape: "Round", form: "Loose", images: ["/pearls/swarovski-1.jpg"] },
  { type: "Swarovski", name: "Peach Swarovski Pearls", shape: "Round", form: "Loose", images: ["/pearls/swarovski-2.jpg"] },
  { type: "Swarovski", name: "Golden Swarovski Pearls", shape: "Round", form: "Loose", images: ["/pearls/swarovski-golden-loose.jpg"] },
];

// BEAD_TYPES: optional filter order and a short blurb per bead type. A type
// used in BEAD_ITEMS but not listed here still gets a filter, just without a blurb.
export const BEAD_TYPES: { name: string; blurb: string }[] = [];

// BEAD_ITEMS: one card each on /beads, same fields as PEARL_ITEMS. Photos go
// under /public/beads: portrait 3:4, 900×1200, under ~250 KB. While the list is
// empty the page shows a "Photos coming soon" note with a WhatsApp prompt.
export const BEAD_ITEMS: CatalogueItem[] = [
  {
    type: "Cubic Zirconia",
    name: "Stylish Real Cubic Zirconia 5 Layer Necklace",
    form: "5 layer necklace",
    images: ["/beads/cz-5-layer-necklace-1.jpg", "/beads/cz-5-layer-necklace-2.jpg"],
  },
  {
    type: "Strawberry Quartz",
    name: "Natural Green Strawberry Quartz 2-Line Oval Tumble Beads Mala / Necklace with Adjustable Dori",
    shape: "Oval tumble",
    form: "2-line mala, adjustable dori",
    images: ["/beads/green-strawberry-quartz-2-line-mala-1.jpg", "/beads/green-strawberry-quartz-2-line-mala-2.jpg"],
  },
  {
    type: "Moonstone",
    name: "Genuine Multicolor Moonstone Beads",
    shape: "Tumble",
    form: "3 strands",
    images: ["/beads/multicolor-moonstone-beads-1.jpg"],
  },
  {
    type: "Agate",
    name: "Hand-Knotted Faceted Agate Oval Bead Necklace",
    shape: "Faceted oval",
    form: "Hand-knotted necklace",
    images: ["/beads/faceted-agate-oval-necklace-1.jpg", "/beads/faceted-agate-oval-necklace-2.jpg"],
  },
  {
    type: "Ruby",
    name: "Natural Ruby 5-Layer Necklace",
    shape: "Faceted rondelle",
    form: "5 layer necklace",
    images: ["/beads/natural-ruby-5-layer-necklace-1.jpg"],
  },
  {
    type: "Ruby",
    name: "5-Strand Natural Ruby Faceted Beads Mala",
    shape: "Faceted rondelle",
    form: "5-strand mala",
    images: ["/beads/natural-ruby-5-strand-mala-1.jpg", "/beads/natural-ruby-5-strand-mala-2.jpg"],
  },
  {
    type: "Crystal",
    name: "Multi-Strand Sunset Ombre Crystal Necklace",
    shape: "Faceted oval",
    form: "Multi-strand necklace",
    images: ["/beads/sunset-ombre-crystal-necklace-1.jpg"],
  },
  {
    type: "Tourmaline",
    name: "Multi-Color Tourmaline Carved Pumpkin Beads Strand",
    shape: "Carved pumpkin",
    form: "2 strands",
    images: ["/beads/tourmaline-carved-pumpkin-strand-1.jpg", "/beads/tourmaline-carved-pumpkin-strand-2.jpg"],
  },
  {
    type: "Ruby",
    name: "Natural Ruby Carved Pumpkin Shape Gemstone Beads",
    shape: "Carved pumpkin",
    form: "2 strands",
    images: ["/beads/ruby-carved-pumpkin-beads-1.jpg", "/beads/ruby-carved-pumpkin-beads-2.jpg"],
  },
  {
    type: "Emerald",
    name: "Natural Emerald Carved Pumpkin Shape Gemstone Beads",
    shape: "Carved pumpkin",
    form: "2 strands",
    images: ["/beads/emerald-carved-pumpkin-beads-1.jpg", "/beads/emerald-carved-pumpkin-beads-2.jpg"],
  },
  {
    type: "Glass",
    name: "Magenta Glass Drop Beads Line – 16 Inch",
    size: "16 inch",
    shape: "Drop",
    form: "Line",
    images: ["/beads/magenta-glass-drop-beads-1.jpg"],
  },
  {
    type: "Strawberry Quartz",
    name: "Green Strawberry Quartz Smooth Oval Beads Strand (16 Inch)",
    size: "16 inch",
    shape: "Smooth oval",
    form: "Strand",
    images: ["/beads/green-strawberry-quartz-oval-strand-0.jpg", "/beads/green-strawberry-quartz-oval-strand-1.jpg"],
  },
  {
    type: "Rose Quartz",
    name: "Natural Pink Rose Quartz Oval Bead Mala",
    shape: "Oval",
    form: "Mala",
    images: ["/beads/rose-quartz-oval-mala-1.jpg", "/beads/rose-quartz-oval-mala-2.jpg"],
  },
  {
    type: "Tiger Eye",
    name: "Natural Tiger Eye Stone Round Beads (6 mm & 8 mm)",
    size: "6 mm, 8 mm",
    shape: "Round, polished",
    form: "Strand",
    details: [
      { label: "Stone", value: "Natural tiger eye, golden-brown with a silky shimmer" },
      { label: "Sizes", value: "6 mm and 8 mm strands" },
      { label: "Believed to", value: "Bring courage, confidence and focus" },
      { label: "Make into", value: "Malas, bracelets or necklaces, strung to order" },
    ],
    images: ["/beads/tiger-eye-round-beads-1.jpg", "/beads/tiger-eye-round-beads-2.jpg"],
  },
  {
    type: "Sunstone",
    name: "Sunstone Round Beads Strand (6 mm)",
    size: "6 mm",
    shape: "Round, polished",
    form: "Strand",
    details: [
      { label: "Look", value: "Warm copper-brown with golden sparkle" },
      { label: "Believed to", value: "Bring warmth, positivity and good fortune" },
      { label: "Make into", value: "Malas, bracelets or necklaces, strung to order" },
    ],
    images: ["/beads/sunstone-round-beads-6mm-1.jpg", "/beads/sunstone-round-beads-6mm-2.jpg"],
  },
];

// Other japa malas shown on the Rudraksha page alongside the rudraksha mala.
const SACRED_MALAS: CatalogueItem[] = [
  {
    type: "Spatika",
    name: "Natural Spatika (Sphatik) Japa Mala – 108 Beads",
    shape: "Faceted round",
    form: "108-bead mala with tassels",
    details: [
      { label: "Beads", value: "108 natural spatika (clear quartz), faceted for sparkle" },
      { label: "Use", value: "Japa (mantra chanting), meditation and daily wear" },
      { label: "Significance", value: "Sacred to Lord Shiva and Goddess Lakshmi; worn for calm and clarity" },
      { label: "Finish", value: "Two colourful wool tassels" },
    ],
    images: ["/rudraksha/spatika-mala-108-1.jpg", "/rudraksha/spatika-mala-108-2.jpg"],
  },
  {
    type: "Tulasi",
    name: "Natural Tulasi (Tulsi) Wood Mala with Carved Pendant",
    shape: "Small cylinder",
    form: "Double-strand mala with pendant",
    details: [
      { label: "Beads", value: "Natural tulasi wood, hand-turned, in two strands" },
      { label: "Pendant", value: "Hand-carved tulasi wood" },
      { label: "Significance", value: "Sacred to Lord Vishnu and Lord Krishna; worn for devotion and purity" },
      { label: "Clasp", value: "Gold-tone screw clasp, easy to put on and take off" },
    ],
    images: ["/rudraksha/tulasi-mala-pendant-1.jpg"],
  },
];

// RUDRAKSHA_ITEMS: one card each on /rudraksha, same fields as BEAD_ITEMS. Photos go
// under /public/rudraksha: portrait 3:4, 900×1200, under ~250 KB.
export const RUDRAKSHA_ITEMS: CatalogueItem[] = (
  [
    // mukhi, origin, deity, ruling planet, beej mantra: as printed on each pack and its MGL lab card
    [2, "South", "Ardhanareeshwara", "Moon", "Om Namah"],
    [3, "North India", "Agni", "Mars", "Om Kleem Namah"],
    [4, "Nepal", "Brahma", "Mercury", "Om Hreem Namah"],
    [5, "Nepal", "Kalaagni Rudra", "Jupiter", "Om Hreem Namah"],
    [6, "Nepal", "Kartikeya", "Venus", "Om Hreem Hum Namah"],
    [7, "Indonesia", "Mahalaxmi", "Saturn", "Om Hum Namah"],
    [8, "Indonesia", "Ganesh", "Rahu", "Om Hum Namah"],
    [9, "Indonesia", "Durga", "Ketu", "Om Hreem Hum Namah"],
    [10, "Indonesia", "Vishnu", null, "Om Hreem Namah"],
  ] as const
).map(([mukhi, origin, deity, planet, mantra]) => ({
  type: origin,
  name: `${mukhi} Mukhi Rudraksha`,
  form: "Single bead on red thread",
  details: [
    { label: "Origin", value: origin },
    { label: "Deity", value: `Lord ${deity}` },
    ...(planet ? [{ label: "Ruling planet", value: planet }] : []),
    { label: "Beej mantra", value: mantra },
  ],
  images: [`/rudraksha/${mukhi}-mukhi-rudraksha.jpg`],
}));

RUDRAKSHA_ITEMS.push({
  type: "Malas",
  name: "Rudraksha Japa Mala (6 mm)",
  size: "6 mm",
  shape: "Round",
  form: "Hand-knotted mala with tassel",
  details: [
    { label: "Beads", value: "Natural rudraksha, 6 mm, knotted between every bead" },
    { label: "Use", value: "Japa (mantra chanting), meditation and daily wear" },
    { label: "Finish", value: "Yellow thread with a guru bead and tassel" },
    { label: "Bulk orders", value: "Available for poojas, temples and gifting" },
  ],
  images: ["/rudraksha/rudraksha-mala-6mm-1.jpg", "/rudraksha/rudraksha-mala-6mm-2.jpg"],
}, ...SACRED_MALAS);
