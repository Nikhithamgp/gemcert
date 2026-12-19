"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { env } from "@/lib/env";
import { AUDIT_ACTIONS, writeAudit } from "@/lib/audit";
import { AuthError, authorize } from "@/lib/auth/dal";
import { clientIp } from "@/lib/request";
import { storage } from "@/lib/storage";
import { ImageValidationError, processImage } from "@/lib/storage/image";
import { fieldErrors, type FieldErrors } from "@/lib/validation/certificate";
import { categorySchema, groupSchema, itemSchema, newCategorySchema, slugify } from "@/lib/catalogue/shared";

export type FormState = { error?: string; fieldErrors?: FieldErrors; ok?: string };
type Dir = "up" | "down";

// ── helpers ─────────────────────────────────────────────────────────────────

async function admin() {
  return authorize("catalogue:manage");
}

/** Wraps a form action so a sign-out or missing permission shows as a message, not a crash. */
async function guarded(run: (actorId: string) => Promise<FormState>): Promise<FormState> {
  let actor;
  try {
    actor = await admin();
  } catch (err) {
    if (err instanceof AuthError) return { error: err.message };
    throw err;
  }
  return run(actor.id);
}

async function audit(action: (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS], actorId: string, after: Record<string, unknown>) {
  await writeAudit(db, { action, actorId, after: after as never, ip: await clientIp() });
}

function refresh() {
  // Catalogue data shows on the home page, category pages, the sitemap and the admin.
  revalidatePath("/", "layout");
}

const bool = (form: FormData, name: string) => form.get(name) === "on";
const str = (form: FormData, name: string) => String(form.get(name) ?? "");

/** Validates and stores an uploaded photo; returns its key or a user-facing error. */
async function storeUpload(form: FormData, field = "photo"): Promise<{ key: string } | { error: string }> {
  const file = form.get(field);
  if (!file || typeof file === "string" || file.size === 0) return { error: "Choose a photo first." };
  try {
    const img = await processImage(Buffer.from(await file.arrayBuffer()), "catalogue", env().MAX_UPLOAD_MB * 1024 * 1024);
    await storage().put(img.key, img.body, img.contentType);
    return { key: img.key };
  } catch (err) {
    if (err instanceof ImageValidationError) return { error: err.message };
    throw err;
  }
}

async function removeObjects(keys: (string | null | undefined)[]) {
  for (const key of keys) if (key) await storage().delete(key).catch(() => undefined);
}

/** Moves one row up or down within its ordered siblings and renumbers them 0…n. */
async function move(
  ids: string[],
  id: string,
  dir: Dir | "first",
  update: (id: string, position: number) => Prisma.PrismaPromise<unknown>,
) {
  const from = ids.indexOf(id);
  if (from < 0) return;
  const to = dir === "first" ? 0 : dir === "up" ? from - 1 : from + 1;
  if (to < 0 || to >= ids.length || to === from) return;
  const next = [...ids];
  next.splice(from, 1);
  next.splice(to, 0, id);
  await db.$transaction(next.map((rowId, position) => update(rowId, position)));
}

// ── categories ──────────────────────────────────────────────────────────────

export async function createCategoryAction(_prev: FormState, form: FormData): Promise<FormState> {
  let createdId: string | undefined;
  const state = await guarded(async (actorId) => {
    const name = str(form, "name");
    const parsed = newCategorySchema.safeParse({
      name,
      blurb: str(form, "blurb"),
      intro: str(form, "intro"),
      visible: bool(form, "visible"),
      slug: str(form, "slug").trim() || slugify(name),
    });
    if (!parsed.success) return { error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    if (await db.catalogueCategory.findUnique({ where: { slug: parsed.data.slug } })) {
      return { error: "Please correct the highlighted fields.", fieldErrors: { slug: ["Another category already uses this address."] } };
    }
    const last = await db.catalogueCategory.aggregate({ _max: { position: true } });
    const created = await db.catalogueCategory.create({
      data: { ...parsed.data, position: (last._max.position ?? -1) + 1 },
    });
    await audit(AUDIT_ACTIONS.CATALOGUE_CATEGORY, actorId, { op: "create", id: created.id, name: created.name, slug: created.slug });
    createdId = created.id;
    return {};
  });
  if (!createdId) return state;
  refresh();
  redirect(`/admin/catalogue/${createdId}?created=1`);
}

export async function updateCategoryAction(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  return guarded(async (actorId) => {
    const parsed = categorySchema.safeParse({
      name: str(form, "name"),
      blurb: str(form, "blurb"),
      intro: str(form, "intro"),
      visible: bool(form, "visible"),
    });
    if (!parsed.success) return { error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    await db.catalogueCategory.update({ where: { id }, data: parsed.data });
    await audit(AUDIT_ACTIONS.CATALOGUE_CATEGORY, actorId, { op: "update", id, ...parsed.data });
    refresh();
    return { ok: "Saved." };
  });
}

export async function setCategoryPhotoAction(id: string, which: "cover" | "page", _prev: FormState, form: FormData): Promise<FormState> {
  return guarded(async (actorId) => {
    const current = await db.catalogueCategory.findUnique({ where: { id } });
    if (!current) return { error: "This category no longer exists." };
    const stored = await storeUpload(form);
    if ("error" in stored) return { error: stored.error };
    const field = which === "cover" ? "coverObjectKey" : "pageObjectKey";
    await db.catalogueCategory.update({ where: { id }, data: { [field]: stored.key } });
    await removeObjects([current[field]]);
    await audit(AUDIT_ACTIONS.CATALOGUE_CATEGORY, actorId, { op: `${which}_photo`, id });
    refresh();
    return { ok: "Photo saved." };
  });
}

export async function removeCategoryPhotoAction(id: string, which: "cover" | "page") {
  const actor = await admin();
  const field = which === "cover" ? "coverObjectKey" : "pageObjectKey";
  const current = await db.catalogueCategory.findUnique({ where: { id } });
  if (!current) return;
  await db.catalogueCategory.update({ where: { id }, data: { [field]: null } });
  await removeObjects([current[field]]);
  await audit(AUDIT_ACTIONS.CATALOGUE_CATEGORY, actor.id, { op: `${which}_photo_remove`, id });
  refresh();
}

export async function toggleCategoryAction(id: string) {
  const actor = await admin();
  const c = await db.catalogueCategory.findUnique({ where: { id } });
  if (!c) return;
  await db.catalogueCategory.update({ where: { id }, data: { visible: !c.visible } });
  await audit(AUDIT_ACTIONS.CATALOGUE_CATEGORY, actor.id, { op: c.visible ? "hide" : "show", id });
  refresh();
}

export async function moveCategoryAction(id: string, dir: Dir) {
  await admin();
  const rows = await db.catalogueCategory.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }], select: { id: true } });
  await move(rows.map((r) => r.id), id, dir, (rowId, position) => db.catalogueCategory.update({ where: { id: rowId }, data: { position } }));
  refresh();
}

export async function deleteCategoryAction(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  let deleted = false;
  const state = await guarded(async (actorId) => {
    const c = await db.catalogueCategory.findUnique({
      where: { id },
      include: { groups: true, items: { include: { photos: true } } },
    });
    if (!c) return { error: "This category no longer exists." };
    if (str(form, "confirm").trim().toLowerCase() !== c.name.trim().toLowerCase()) {
      return { error: `Type “${c.name}” to confirm.`, fieldErrors: { confirm: ["The name doesn't match."] } };
    }
    await db.catalogueCategory.delete({ where: { id } });
    await removeObjects([
      c.coverObjectKey,
      c.pageObjectKey,
      ...c.groups.map((g) => g.coverObjectKey),
      ...c.items.flatMap((i) => i.photos.map((p) => p.objectKey)),
    ]);
    await audit(AUDIT_ACTIONS.CATALOGUE_CATEGORY, actorId, { op: "delete", id, name: c.name, items: c.items.length });
    deleted = true;
    return {};
  });
  if (!deleted) return state;
  refresh();
  redirect("/admin/catalogue?deleted=1");
}

// ── groups ──────────────────────────────────────────────────────────────────

function parseGroup(form: FormData) {
  return groupSchema.safeParse({
    name: str(form, "name"),
    blurb: str(form, "blurb"),
    subtitle: str(form, "subtitle"),
    tag: str(form, "tag"),
  });
}

/**
 * Group names must differ within a category, also as web addresses: on the
 * Navaratna layout each group has its own page at /<category>/<slugified name>.
 */
async function nameTaken(categoryId: string, name: string, exceptId?: string) {
  const slug = slugify(name);
  const others = await db.catalogueGroup.findMany({ where: { categoryId, id: exceptId ? { not: exceptId } : undefined }, select: { name: true } });
  return others.some((o) => slugify(o.name) === slug);
}

export async function createGroupAction(categoryId: string, _prev: FormState, form: FormData): Promise<FormState> {
  return guarded(async (actorId) => {
    const parsed = parseGroup(form);
    if (!parsed.success) return { error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    if (await nameTaken(categoryId, parsed.data.name)) {
      return { error: "That name is already used in this category.", fieldErrors: { name: ["Already used."] } };
    }
    const last = await db.catalogueGroup.aggregate({ where: { categoryId }, _max: { position: true } });
    const g = await db.catalogueGroup.create({ data: { ...parsed.data, categoryId, position: (last._max.position ?? -1) + 1 } });
    await audit(AUDIT_ACTIONS.CATALOGUE_GROUP, actorId, { op: "create", id: g.id, categoryId, name: g.name });
    refresh();
    return { ok: "Added." };
  });
}

export async function updateGroupAction(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  return guarded(async (actorId) => {
    const parsed = parseGroup(form);
    if (!parsed.success) return { error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    const g = await db.catalogueGroup.findUnique({ where: { id } });
    if (!g) return { error: "This group no longer exists." };
    if (await nameTaken(g.categoryId, parsed.data.name, id)) return { error: "That name is already used in this category.", fieldErrors: { name: ["Already used."] } };
    await db.catalogueGroup.update({ where: { id }, data: parsed.data });
    await audit(AUDIT_ACTIONS.CATALOGUE_GROUP, actorId, { op: "update", id, ...parsed.data });
    refresh();
    return { ok: "Saved." };
  });
}

export async function deleteGroupAction(id: string) {
  const actor = await admin();
  const g = await db.catalogueGroup.findUnique({ where: { id } });
  if (!g) return;
  // Items in the group stay; they just lose their group (onDelete: SetNull).
  await db.catalogueGroup.delete({ where: { id } });
  await removeObjects([g.coverObjectKey]);
  await audit(AUDIT_ACTIONS.CATALOGUE_GROUP, actor.id, { op: "delete", id, name: g.name });
  refresh();
}

export async function setGroupPhotoAction(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  return guarded(async (actorId) => {
    const current = await db.catalogueGroup.findUnique({ where: { id } });
    if (!current) return { error: "This group no longer exists." };
    const stored = await storeUpload(form);
    if ("error" in stored) return { error: stored.error };
    await db.catalogueGroup.update({ where: { id }, data: { coverObjectKey: stored.key } });
    await removeObjects([current.coverObjectKey]);
    await audit(AUDIT_ACTIONS.CATALOGUE_GROUP, actorId, { op: "cover_photo", id });
    refresh();
    return { ok: "Photo saved." };
  });
}

export async function removeGroupPhotoAction(id: string) {
  const actor = await admin();
  const current = await db.catalogueGroup.findUnique({ where: { id } });
  if (!current) return;
  await db.catalogueGroup.update({ where: { id }, data: { coverObjectKey: null } });
  await removeObjects([current.coverObjectKey]);
  await audit(AUDIT_ACTIONS.CATALOGUE_GROUP, actor.id, { op: "cover_photo_remove", id });
  refresh();
}

export async function moveGroupAction(id: string, dir: Dir) {
  await admin();
  const g = await db.catalogueGroup.findUnique({ where: { id } });
  if (!g) return;
  const rows = await db.catalogueGroup.findMany({
    where: { categoryId: g.categoryId },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });
  await move(rows.map((r) => r.id), id, dir, (rowId, position) => db.catalogueGroup.update({ where: { id: rowId }, data: { position } }));
  refresh();
}

// ── items ───────────────────────────────────────────────────────────────────

function parseItem(form: FormData) {
  const labels = form.getAll("detailLabel").map(String);
  const values = form.getAll("detailValue").map(String);
  return itemSchema.safeParse({
    name: str(form, "name"),
    groupId: str(form, "groupId"),
    size: str(form, "size"),
    shape: str(form, "shape"),
    form: str(form, "form"),
    price: str(form, "price"),
    description: str(form, "description"),
    details: labels.map((label, i) => ({ label, value: values[i] ?? "" })),
    visible: bool(form, "visible"),
  });
}

async function groupBelongs(groupId: string | null, categoryId: string) {
  if (!groupId) return true;
  return !!(await db.catalogueGroup.findFirst({ where: { id: groupId, categoryId } }));
}

export async function createItemAction(categoryId: string, _prev: FormState, form: FormData): Promise<FormState> {
  let createdId: string | undefined;
  const state = await guarded(async (actorId) => {
    const parsed = parseItem(form);
    if (!parsed.success) return { error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    if (!(await groupBelongs(parsed.data.groupId, categoryId))) return { error: "Pick a group from this category." };
    const last = await db.catalogueItem.aggregate({ where: { categoryId }, _max: { position: true } });
    const item = await db.catalogueItem.create({
      data: { ...parsed.data, categoryId, position: (last._max.position ?? -1) + 1 },
    });
    await audit(AUDIT_ACTIONS.CATALOGUE_ITEM, actorId, { op: "create", id: item.id, categoryId, name: item.name });
    createdId = item.id;
    return {};
  });
  if (!createdId) return state;
  refresh();
  redirect(`/admin/catalogue/items/${createdId}?added=1`);
}

export async function updateItemAction(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  return guarded(async (actorId) => {
    const parsed = parseItem(form);
    if (!parsed.success) return { error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    const item = await db.catalogueItem.findUnique({ where: { id } });
    if (!item) return { error: "This item no longer exists." };
    if (!(await groupBelongs(parsed.data.groupId, item.categoryId))) return { error: "Pick a group from this category." };
    await db.catalogueItem.update({ where: { id }, data: parsed.data });
    await audit(AUDIT_ACTIONS.CATALOGUE_ITEM, actorId, { op: "update", id, name: parsed.data.name });
    refresh();
    return { ok: "Saved." };
  });
}

export async function toggleItemAction(id: string) {
  const actor = await admin();
  const item = await db.catalogueItem.findUnique({ where: { id } });
  if (!item) return;
  await db.catalogueItem.update({ where: { id }, data: { visible: !item.visible } });
  await audit(AUDIT_ACTIONS.CATALOGUE_ITEM, actor.id, { op: item.visible ? "hide" : "show", id });
  refresh();
}

export async function moveItemAction(id: string, dir: Dir) {
  await admin();
  const item = await db.catalogueItem.findUnique({ where: { id } });
  if (!item) return;
  const rows = await db.catalogueItem.findMany({
    where: { categoryId: item.categoryId },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });
  await move(rows.map((r) => r.id), id, dir, (rowId, position) => db.catalogueItem.update({ where: { id: rowId }, data: { position } }));
  refresh();
}

export async function deleteItemAction(id: string) {
  const actor = await admin();
  const item = await db.catalogueItem.findUnique({ where: { id }, include: { photos: true } });
  if (!item) redirect("/admin/catalogue");
  await db.catalogueItem.delete({ where: { id } });
  await removeObjects(item.photos.map((p) => p.objectKey));
  await audit(AUDIT_ACTIONS.CATALOGUE_ITEM, actor.id, { op: "delete", id, name: item.name, photos: item.photos.length });
  refresh();
  redirect(`/admin/catalogue/${item.categoryId}?itemDeleted=1`);
}

/**
 * Creates one item from a single photo, for stock that has no details yet. It is
 * named "<Category> design N" with the next free N, so customers can quote it on
 * WhatsApp; the name and details can be filled in later. Called once per photo.
 */
export async function addItemFromPhotoAction(categoryId: string, groupId: string | null, form: FormData): Promise<FormState> {
  return guarded(async (actorId) => {
    const category = await db.catalogueCategory.findUnique({ where: { id: categoryId }, select: { name: true } });
    if (!category) return { error: "This category no longer exists." };
    if (!(await groupBelongs(groupId, categoryId))) return { error: "Pick a group from this category." };
    const stored = await storeUpload(form);
    if ("error" in stored) return { error: stored.error };

    const prefix = `${category.name} design `;
    const existing = await db.catalogueItem.findMany({ where: { categoryId, name: { startsWith: prefix } }, select: { name: true } });
    const used = existing.map((i) => Number(i.name.slice(prefix.length))).filter(Number.isInteger);
    const name = `${prefix}${Math.max(0, ...used) + 1}`;

    const last = await db.catalogueItem.aggregate({ where: { categoryId }, _max: { position: true } });
    const item = await db.catalogueItem.create({
      data: {
        categoryId,
        groupId,
        name,
        details: [],
        visible: true,
        position: (last._max.position ?? -1) + 1,
        photos: { create: { objectKey: stored.key, position: 0 } },
      },
    });
    await audit(AUDIT_ACTIONS.CATALOGUE_ITEM, actorId, { op: "create_from_photo", id: item.id, categoryId, name });
    refresh();
    return { ok: name };
  });
}

// ── item photos ─────────────────────────────────────────────────────────────

/** Adds one photo to the end of an item's photos. Called once per photo by the uploader. */
export async function addItemPhotoAction(itemId: string, form: FormData): Promise<FormState> {
  return guarded(async (actorId) => {
    if (!(await db.catalogueItem.findUnique({ where: { id: itemId } }))) return { error: "This item no longer exists." };
    const stored = await storeUpload(form);
    if ("error" in stored) return { error: stored.error };
    const last = await db.cataloguePhoto.aggregate({ where: { itemId }, _max: { position: true } });
    await db.cataloguePhoto.create({ data: { itemId, objectKey: stored.key, position: (last._max.position ?? -1) + 1 } });
    await audit(AUDIT_ACTIONS.CATALOGUE_PHOTO, actorId, { op: "add", itemId });
    refresh();
    return { ok: "Photo added." };
  });
}

/** Swaps the file behind a photo, keeping its place in the order. */
export async function replaceItemPhotoAction(photoId: string, form: FormData): Promise<FormState> {
  return guarded(async (actorId) => {
    const photo = await db.cataloguePhoto.findUnique({ where: { id: photoId } });
    if (!photo) return { error: "This photo no longer exists." };
    const stored = await storeUpload(form);
    if ("error" in stored) return { error: stored.error };
    await db.cataloguePhoto.update({ where: { id: photoId }, data: { objectKey: stored.key } });
    await removeObjects([photo.objectKey]);
    await audit(AUDIT_ACTIONS.CATALOGUE_PHOTO, actorId, { op: "replace", itemId: photo.itemId, photoId });
    refresh();
    return { ok: "Photo replaced." };
  });
}

export async function deleteItemPhotoAction(photoId: string) {
  const actor = await admin();
  const photo = await db.cataloguePhoto.findUnique({ where: { id: photoId } });
  if (!photo) return;
  await db.cataloguePhoto.delete({ where: { id: photoId } });
  await removeObjects([photo.objectKey]);
  await audit(AUDIT_ACTIONS.CATALOGUE_PHOTO, actor.id, { op: "delete", itemId: photo.itemId, photoId });
  refresh();
}

export async function moveItemPhotoAction(photoId: string, dir: Dir | "first") {
  await admin();
  const photo = await db.cataloguePhoto.findUnique({ where: { id: photoId } });
  if (!photo) return;
  const rows = await db.cataloguePhoto.findMany({
    where: { itemId: photo.itemId },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });
  await move(rows.map((r) => r.id), photoId, dir, (rowId, position) => db.cataloguePhoto.update({ where: { id: rowId }, data: { position } }));
  refresh();
}
