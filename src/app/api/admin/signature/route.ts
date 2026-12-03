import { AuthError, authorize } from "@/lib/auth/dal";
import { getLabSettings } from "@/lib/settings";
import { storage } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Staff-only: the signatory's signature, so it is never downloadable from the public site. */
export async function GET() {
  try {
    await authorize("certificate:print");
  } catch (err) {
    if (err instanceof AuthError) return new Response(err.message, { status: err.status });
    throw err;
  }
  const settings = await getLabSettings();
  const obj = settings.signatureObjectKey ? await storage().get(settings.signatureObjectKey) : null;
  if (!obj) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(obj.body), {
    headers: { "Content-Type": obj.contentType, "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" },
  });
}
