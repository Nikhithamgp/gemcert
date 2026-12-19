import "server-only";
import { db } from "@/lib/db";
import type { CategoryIcon } from "@/lib/site";
import { photoUrl, readDetails, slugify, type ItemDetail } from "./shared";

export type PublicItem = {
  id: string;
  group: string | null;
  name: string;
  size: string | null;
  shape: string | null;
  form: string | null;
  price: string | null;
  description: string | null;
  details: ItemDetail[];
  images: string[];
};

export type PublicCategory = {
  id: string;
  slug: string;
  name: string;
  blurb: string;
  intro: string | null;
  layout: "GRID" | "NAVARATNA";
  cover: string | null;
  pagePhoto: string | null;
  icon: CategoryIcon | null;
};

function toPublicCategory(c: {
  id: string;
  slug: string;
  name: string;
  blurb: string;
  intro: string | null;
  layout: "GRID" | "NAVARATNA";
  coverObjectKey: string | null;
  pageObjectKey: string | null;
  icon: unknown;
}): PublicCategory {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    blurb: c.blurb,
    intro: c.intro,
    layout: c.layout,
    cover: c.coverObjectKey ? photoUrl(c.coverObjectKey) : null,
    pagePhoto: c.pageObjectKey ? photoUrl(c.pageObjectKey) : null,
    icon: (c.icon as CategoryIcon | null) ?? null,
  };
}

/** Categories shown on the home page, in the admin's order. */
export async function visibleCategories(): Promise<PublicCategory[]> {
  const rows = await db.catalogueCategory.findMany({ where: { visible: true }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  return rows.map(toPublicCategory);
}

/** A group shown as its own page (Navaratna layout: one section per stone). */
export type PublicSection = {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  tag: string | null;
  blurb: string | null;
  /** Card photo (3:2). */
  cover: string | null;
  /** Small round picture: the first item's main photo, else the card photo. */
  thumb: string | null;
  count: number;
};

const ORDER = [{ position: "asc" as const }, { createdAt: "asc" as const }];

const itemInclude = { group: true, photos: { orderBy: ORDER } } as const;

type ItemRow = {
  id: string;
  name: string;
  size: string | null;
  shape: string | null;
  form: string | null;
  price: string | null;
  description: string | null;
  details: unknown;
  group: { name: string } | null;
  photos: { objectKey: string }[];
};

function toPublicItem(i: ItemRow): PublicItem {
  return {
    id: i.id,
    group: i.group?.name ?? null,
    name: i.name,
    size: i.size,
    shape: i.shape,
    form: i.form,
    price: i.price,
    description: i.description,
    details: readDetails(i.details),
    images: i.photos.map((p) => photoUrl(p.objectKey)),
  };
}

function toSections(
  groups: { id: string; name: string; subtitle: string | null; tag: string | null; blurb: string | null; coverObjectKey: string | null }[],
  items: PublicItem[],
): PublicSection[] {
  const seen = new Set<string>();
  const out: PublicSection[] = [];
  for (const g of groups) {
    const slug = slugify(g.name);
    // Two names that read the same in a web address: the first one wins the address.
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    const own = items.filter((i) => i.group === g.name);
    const cover = g.coverObjectKey ? photoUrl(g.coverObjectKey) : null;
    out.push({
      id: g.id,
      slug,
      name: g.name,
      subtitle: g.subtitle,
      tag: g.tag,
      blurb: g.blurb,
      cover,
      thumb: own.find((i) => i.images[0])?.images[0] ?? cover,
      count: own.length,
    });
  }
  return out;
}

async function loadCategory(where: { slug: string } | { layout: "NAVARATNA" }) {
  const c = await db.catalogueCategory.findFirst({
    where: { ...where, visible: true },
    orderBy: ORDER,
    include: {
      groups: { orderBy: ORDER },
      items: { where: { visible: true }, orderBy: ORDER, include: itemInclude },
    },
  });
  if (!c) return null;
  const items = c.items.map(toPublicItem);
  return {
    category: toPublicCategory(c),
    groups: c.groups.map((g) => ({ name: g.name, blurb: g.blurb ?? "" })),
    sections: toSections(c.groups, items),
    items,
  };
}

/** A visible category with its groups, sections and visible items, or null. */
export async function categoryPage(slug: string) {
  return loadCategory({ slug });
}

/** One section (e.g. Ruby under Navaratna) of a visible Navaratna-layout category, or null. */
export async function sectionPage(categorySlug: string, sectionSlug: string) {
  const data = await loadCategory({ slug: categorySlug });
  if (!data || data.category.layout !== "NAVARATNA") return null;
  const index = data.sections.findIndex((s) => s.slug === sectionSlug);
  if (index < 0) return null;
  const section = data.sections[index]!;
  return {
    category: data.category,
    section,
    items: data.items.filter((i) => i.group === section.name),
    sections: data.sections,
  };
}

/** Sections of the first visible Navaratna-layout category, for the home page strip. */
export async function navaratnaStrip() {
  const data = await loadCategory({ layout: "NAVARATNA" });
  if (!data) return null;
  return { slug: data.category.slug, name: data.category.name, sections: data.sections };
}

/** Section addresses (e.g. "navaratna/ruby") for the sitemap. */
export async function visibleSectionPaths(): Promise<string[]> {
  const cats = await db.catalogueCategory.findMany({
    where: { visible: true, layout: "NAVARATNA" },
    orderBy: ORDER,
    select: { slug: true, groups: { orderBy: ORDER, select: { name: true } } },
  });
  return cats.flatMap((c) => [...new Set(c.groups.map((g) => slugify(g.name)).filter(Boolean))].map((s) => `${c.slug}/${s}`));
}

/** Slugs for the sitemap. */
export async function visibleCategorySlugs(): Promise<string[]> {
  const rows = await db.catalogueCategory.findMany({ where: { visible: true }, select: { slug: true }, orderBy: { position: "asc" } });
  return rows.map((r) => r.slug);
}
