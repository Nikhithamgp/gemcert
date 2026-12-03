"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { AUDIT_ACTIONS, diff, writeAudit } from "@/lib/audit";
import { AuthError, authorize } from "@/lib/auth/dal";
import { getLabSettings } from "@/lib/settings";
import { storage } from "@/lib/storage";
import { ImageValidationError, processImage } from "@/lib/storage/image";
import { labSettingsSchema } from "@/lib/validation/settings";
import { clientIp } from "@/lib/request";
import { fieldErrors, type FieldErrors } from "@/lib/validation/certificate";

export type SettingsState = { error?: string; fieldErrors?: FieldErrors; ok?: boolean };

const KEYS = Object.keys(labSettingsSchema.shape) as (keyof typeof labSettingsSchema.shape)[];

export async function saveSettingsAction(_prev: SettingsState, form: FormData): Promise<SettingsState> {
  let actor;
  try {
    actor = await authorize("settings:manage");
  } catch (err) {
    if (err instanceof AuthError) return { error: err.message };
    throw err;
  }
  const raw = Object.fromEntries(KEYS.map((k) => [k, String(form.get(k) ?? "")]));
  const parsed = labSettingsSchema.safeParse(raw);
  if (!parsed.success) return { error: "Please correct the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };

  const current = await getLabSettings();
  const logo = await uploadedImage(form, "logo", "removeLogo", current.logoObjectKey);
  if ("error" in logo) return logo.error;
  const signature = await uploadedImage(form, "signature", "removeSignature", current.signatureObjectKey);
  if ("error" in signature) return signature.error;
  const logoObjectKey = logo.key;
  const signatureObjectKey = signature.key;

  const updated = await db.labSettings.update({
    where: { id: 1 },
    data: { ...parsed.data, logoObjectKey, signatureObjectKey },
  });
  const before = { ...current, cardWidthMm: current.cardWidthMm.toString(), cardHeightMm: current.cardHeightMm.toString(), updatedAt: null };
  const after = { ...updated, cardWidthMm: updated.cardWidthMm.toString(), cardHeightMm: updated.cardHeightMm.toString(), updatedAt: null };
  const changes = diff(before, after);
  if (changes) {
    await writeAudit(db, {
      action: AUDIT_ACTIONS.SETTINGS_UPDATE,
      actorId: actor.id,
      before: changes.before as never,
      after: changes.after as never,
      ip: await clientIp(),
    });
  }
  // Old images are only removed after the new ones are saved. Certificates reference the
  // current logo/signature at render time, so the previous objects are no longer needed.
  for (const [before, now] of [
    [current.logoObjectKey, logoObjectKey],
    [current.signatureObjectKey, signatureObjectKey],
  ]) {
    if (before && before !== now) await storage().delete(before).catch(() => undefined);
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Handles an optional image upload field with a "remove" checkbox. Returns the object key to keep. */
async function uploadedImage(
  form: FormData,
  field: "logo" | "signature",
  removeField: string,
  currentKey: string | null,
): Promise<{ key: string | null } | { error: SettingsState }> {
  const file = form.get(field);
  if (file && typeof file !== "string" && file.size > 0) {
    try {
      const img = await processImage(Buffer.from(await file.arrayBuffer()), "logo", env().MAX_UPLOAD_MB * 1024 * 1024);
      await storage().put(img.key, img.body, img.contentType);
      return { key: img.key };
    } catch (err) {
      if (err instanceof ImageValidationError) return { error: { error: err.message, fieldErrors: { [field]: [err.message] } } };
      throw err;
    }
  }
  return { key: form.get(removeField) === "on" ? null : currentKey };
}
