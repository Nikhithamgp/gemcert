/**
 * Copies the catalogue that used to live in src/lib/site.ts (and its photos in
 * /public) into the database and image storage, so admins can edit it under
 * /admin/catalogue:
 *
 *   npm run catalogue:import
 *
 * Safe to run on every deploy: it does nothing once any category exists, so it
 * never overwrites changes made in the admin. The original photos in /public
 * are only read, never moved or deleted.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { scriptClient } from "./db";
import { LocalStorage } from "../src/lib/storage/local";
import { S3Storage } from "../src/lib/storage/s3";
import type { ObjectStorage } from "../src/lib/storage/keys";
import { BEAD_ITEMS, BEAD_TYPES, CATEGORIES, NAVARATNA, PEARL_ITEMS, PEARL_TYPES, RUDRAKSHA_ITEMS, type CatalogueItem } from "../src/lib/site";
import { slugify } from "../src/lib/catalogue/shared";

function storage(): ObjectStorage {
  if (process.env.STORAGE_DRIVER === "s3") {
    return new S3Storage({
      endpoint: process.env.S3_ENDPOINT || undefined,
      region: process.env.S3_REGION || "auto",
      bucket: process.env.S3_BUCKET!,
      accessKeyId: process.env.S3_ACCESS_KEY_ID!,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
    });
  }
  return new LocalStorage(process.env.LOCAL_STORAGE_DIR || "./storage");
}

/** Page introductions that used to be written into the /pearls, /beads and /navaratna pages. */
const INTROS: Record<string, string> = {
  pearls:
    "Pearls available now at our Warangal shop, from rare natural Basra and lustrous South Sea pearls to freshwater and Swarovski crystal pearls, loose, strung or set in gold. Tap any piece to ask for more photos and the price on WhatsApp.",
  beads:
    "Beads available now at our Warangal shop: gemstone and crystal beads, loose or strung into malas and bracelets. Tap any piece to ask for more photos and the price on WhatsApp.",
  navaratna:
    "Navaratna means “nine gems”. Each stone is traditionally linked to one of the nine grahas, from Ruby for the Sun to Cat's Eye for Ketu, and worn to strengthen that planet's influence.\n\n" +
    "Buy any stone on its own, or choose a matched set of all nine for a ring or pendant. Bring the stone and weight your astrologer has suggested, and we'll show you options at the shop or send photos and prices on WhatsApp.",
  rudraksha:
    "Rudraksha is the sacred seed of the Elaeocarpus tree, worn since ancient times as a blessing of Lord Shiva. Each bead is known by its mukhi, the number of natural lines on its face, and every mukhi is linked to its own deity, ruling planet and beej mantra.\n\n" +
    "Each bead comes lab-certified, with its origin stated: Nepal, Indonesia or India. Filter by origin below, or tell us the mukhi your astrologer has suggested and we'll send photos and the price on WhatsApp.",
};

const PAGE_PHOTOS: Record<string, string> = { navaratna: "/navaratna/hero.jpg" };

const store = storage();
const uploaded = new Map<string, string>();

/** Uploads /public<src> once and returns its object key (null when there is no photo). */
async function upload(src: string | undefined): Promise<string | null> {
  if (!src) return null;
  const cached = uploaded.get(src);
  if (cached) return cached;
  if (!src.toLowerCase().endsWith(".jpg") && !src.toLowerCase().endsWith(".jpeg")) throw new Error(`Only .jpg photos are imported: ${src}`);
  const body = await readFile(path.join(process.cwd(), "public", src));
  const key = `catalogue/${randomUUID()}.jpg`;
  await store.put(key, body, "image/jpeg");
  uploaded.set(src, key);
  return key;
}

async function main() {
  const db = scriptClient();
  try {
    const existing = await db.catalogueCategory.count();
    if (existing > 0) {
      console.log(`Catalogue import skipped: ${existing} categories already exist (edit them in /admin/catalogue).`);
      return;
    }

    // Upload every photo first; database rows are then written in one transaction.
    type Plan = {
      slug: string;
      name: string;
      blurb: string;
      intro: string | null;
      icon: unknown;
      layout: "GRID" | "NAVARATNA";
      cover: string | null;
      page: string | null;
      groups: { name: string; blurb: string | null; subtitle?: string; tag?: string; cover?: string | null }[];
      items: {
        name: string;
        group: string | null;
        size?: string;
        shape?: string;
        form?: string;
        price?: string;
        description?: string;
        details: { label: string; value: string }[];
        photos: string[];
      }[];
    };

    const gridItems = async (items: CatalogueItem[]) => {
      const out: Plan["items"] = [];
      for (const i of items) {
        const photos: string[] = [];
        for (const src of i.images ?? []) photos.push((await upload(src))!);
        out.push({ name: i.name, group: i.type, size: i.size, shape: i.shape, form: i.form, price: i.price, details: i.details ?? [], photos });
      }
      return out;
    };

    const plans: Plan[] = [];
    for (const c of CATEGORIES) {
      const slug = c.href ? c.href.replace(/^\//, "") : slugify(c.name);
      const plan: Plan = {
        slug,
        name: c.name,
        blurb: c.blurb,
        intro: INTROS[slug] ?? null,
        icon: c.icon,
        layout: slug === "navaratna" ? "NAVARATNA" : "GRID",
        cover: await upload(c.image),
        page: await upload(PAGE_PHOTOS[slug]),
        groups: [],
        items: [],
      };
      if (slug === "navaratna") {
        // Each stone is a group with its own page (/navaratna/ruby); its
        // close-up photo becomes the first item filed under it.
        for (const s of NAVARATNA) {
          plan.groups.push({ name: s.name, blurb: s.blurb, subtitle: s.local, tag: s.graha, cover: await upload(s.cover) });
          const photo = await upload(s.image);
          plan.items.push({ name: s.name, group: s.name, details: [], photos: photo ? [photo] : [] });
        }
      } else if (slug === "pearls") {
        plan.groups = PEARL_TYPES.map((t) => ({ name: t.name, blurb: t.blurb }));
        plan.items = await gridItems(PEARL_ITEMS);
      } else if (slug === "beads") {
        plan.groups = BEAD_TYPES.map((t) => ({ name: t.name, blurb: t.blurb }));
        plan.items = await gridItems(BEAD_ITEMS);
      } else if (slug === "rudraksha") {
        plan.items = await gridItems(RUDRAKSHA_ITEMS);
      }
      // Any group an item uses but the type list missed still becomes a group.
      for (const it of plan.items) {
        if (it.group && !plan.groups.some((g) => g.name === it.group)) plan.groups.push({ name: it.group, blurb: null });
      }
      plans.push(plan);
    }

    await db.$transaction(
      async (tx) => {
        for (const [position, p] of plans.entries()) {
          const category = await tx.catalogueCategory.create({
            data: {
              slug: p.slug,
              name: p.name,
              blurb: p.blurb,
              intro: p.intro,
              icon: p.icon as object,
              layout: p.layout,
              coverObjectKey: p.cover,
              pageObjectKey: p.page,
              position,
              visible: true,
            },
          });
          const groupIds = new Map<string, string>();
          for (const [gi, g] of p.groups.entries()) {
            const row = await tx.catalogueGroup.create({
              data: {
                categoryId: category.id,
                name: g.name,
                blurb: g.blurb,
                subtitle: g.subtitle ?? null,
                tag: g.tag ?? null,
                coverObjectKey: g.cover ?? null,
                position: gi,
              },
            });
            groupIds.set(g.name, row.id);
          }
          for (const [ii, it] of p.items.entries()) {
            await tx.catalogueItem.create({
              data: {
                categoryId: category.id,
                groupId: it.group ? groupIds.get(it.group) : null,
                name: it.name,
                size: it.size ?? null,
                shape: it.shape ?? null,
                form: it.form ?? null,
                price: it.price ?? null,
                description: it.description ?? null,
                details: it.details,
                position: ii,
                photos: { create: it.photos.map((objectKey, pi) => ({ objectKey, position: pi })) },
              },
            });
          }
        }
      },
      { timeout: 60_000 },
    );

    const items = plans.reduce((n, p) => n + p.items.length, 0);
    console.log(`Catalogue imported: ${plans.length} categories, ${items} items, ${uploaded.size} photos.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
