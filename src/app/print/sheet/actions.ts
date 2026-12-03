"use server";

import { authorize } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { recordPrint } from "@/lib/certificates/service";
import { clientIp } from "@/lib/request";

/** Audits a sheet print: one "printed" entry per issued certificate on it (reprint tracking). */
export async function recordSheetPrintAction(ids: string[]) {
  const actor = await authorize("certificate:print");
  const valid = ids.filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 50);
  if (valid.length === 0) return;
  const certs = await db.certificate.findMany({ where: { id: { in: valid }, status: "PUBLISHED" }, select: { id: true } });
  const ip = await clientIp();
  for (const c of certs) await recordPrint(actor, c.id, "CARD", { ip });
}
