/**
 * Catalogue helpers safe to use on both server and client.
 */
import { z } from "zod";

/** Public URL of a stored catalogue photo. Keys are random and never reused, so the URL can be cached forever. */
export function photoUrl(objectKey: string): string {
  return `/api/public/catalogue/${objectKey.replace(/^catalogue\//, "")}`;
}

/**
 * First path segments the app already uses; a category with one of these slugs
 * would be unreachable or would hide a real page.
 */
export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "login",
  "logout",
  "v",
  "verify",
  "print",
  "robots.txt",
  "sitemap.xml",
  "opengraph-image",
  "icon",
  "favicon.ico",
  "_next",
]);

/** "Gold Jewellery" → "gold-jewellery", "Cat's Eye" → "cats-eye". */
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

export type ItemDetail = { label: string; value: string };

/** Reads the stored details JSON defensively: anything malformed is dropped. */
export function readDetails(value: unknown): ItemDetail[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((d): d is ItemDetail => !!d && typeof d === "object" && typeof d.label === "string" && typeof d.value === "string")
    .map((d) => ({ label: d.label, value: d.value }));
}

/** Finds a detail by label, case-insensitively (used by the Navaratna layout for "Planet" and "Local name"). */
export function detailValue(details: ItemDetail[], ...labels: string[]): string | undefined {
  const wanted = labels.map((l) => l.toLowerCase());
  return details.find((d) => wanted.includes(d.label.trim().toLowerCase()))?.value;
}

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const optionalText = (max: number) =>
  text(max)
    .optional()
    .transform((v) => (v ? v : null));

export const categorySchema = z.object({
  name: text(60).min(1, "Enter a name."),
  blurb: text(240).min(1, "Enter a short description for the home page card."),
  intro: optionalText(1200),
  visible: z.boolean(),
});

export const newCategorySchema = categorySchema.extend({
  slug: z
    .string()
    .trim()
    .min(1, "Enter a web address.")
    .max(60)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lower-case letters, numbers and single hyphens only.")
    .refine((s) => !RESERVED_SLUGS.has(s), "That address is already used by another part of the website."),
});

export const groupSchema = z.object({
  name: text(40)
    .min(1, "Enter a name.")
    .refine((n) => slugify(n) !== "", "Use at least one letter or number."),
  blurb: optionalText(600),
  subtitle: optionalText(60),
  tag: optionalText(30),
});

const detailSchema = z.object({ label: text(40), value: text(120) });

export const itemSchema = z.object({
  name: text(100).min(1, "Enter a name."),
  groupId: z
    .string()
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.uuid().nullable()),
  size: optionalText(60),
  shape: optionalText(60),
  form: optionalText(60),
  price: optionalText(60),
  description: optionalText(600),
  details: z
    .array(detailSchema)
    .max(12, "Up to 12 extra details.")
    .transform((list) => list.filter((d) => d.label && d.value)),
  visible: z.boolean(),
});

export type ItemInput = z.infer<typeof itemSchema>;
