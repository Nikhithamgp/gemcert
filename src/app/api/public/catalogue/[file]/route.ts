import { OBJECT_KEY_PATTERN, storage } from "@/lib/storage";

/**
 * Website catalogue photos. Each upload gets a new random key (replacing a photo
 * makes a new one), so a served file never changes and can be cached for a year.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const key = `catalogue/${file}`;
  if (!OBJECT_KEY_PATTERN.test(key)) return new Response("Not found", { status: 404 });
  const obj = await storage().get(key);
  if (!obj) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(new Uint8Array(obj.body), {
    headers: {
      "Content-Type": obj.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": "inline",
    },
  });
}
