import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { logoUrl, toPrintable } from "@/lib/certificates/printable";
import { getLabSettings, publicLabInfo } from "@/lib/settings";
import { CardBack, CardFront } from "@/components/certificate/certificate-print";
import { SheetToolbar } from "./sheet-toolbar";

export const metadata: Metadata = { title: "Print A4 card sheet", robots: { index: false } };

/** Certificates per A4 sheet: one row each, front on the left and back on the right. */
const PER_SHEET = 5;
/** Most certificates one sheet print run accepts (10 pages). */
const MAX_CERTS = 50;
/** Gap between the front and back columns, and the largest gap between rows (mm). */
const COLUMN_GAP_MM = 14;
const MAX_ROW_GAP_MM = 3.4;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function SheetPrintPage({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  await requirePermission("certificate:print");
  const raw = (await searchParams).id;
  const requested = [...new Set((Array.isArray(raw) ? raw : raw ? [raw] : []).filter((id) => UUID.test(id)))].slice(0, MAX_CERTS);

  const rows = requested.length ? await db.certificate.findMany({ where: { id: { in: requested } } }) : [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  // Keep the order they were selected in; only issued (published) certificates go on the sheet.
  const ordered = requested.map((id) => byId.get(id)).filter((r) => r !== undefined);
  const published = ordered.filter((r) => r.status === "PUBLISHED");
  const skipped = ordered.filter((r) => r.status !== "PUBLISHED");

  const settings = await getLabSettings();
  const lab = publicLabInfo(settings);
  const logo = logoUrl(lab);
  const width = Number(settings.cardWidthMm);
  const height = Number(settings.cardHeightMm);
  const printables = await Promise.all(published.map((c) => toPrintable(c)));

  const sheets: (typeof printables)[] = [];
  for (let i = 0; i < printables.length; i += PER_SHEET) sheets.push(printables.slice(i, i + PER_SHEET));

  // Five rows centred on the page, with up to 3.4mm between rows (less if the card is taller).
  const rowGap = Math.max(0, Math.min(MAX_ROW_GAP_MM, (297 - 10 - PER_SHEET * height) / (PER_SHEET - 1)));
  const blockHeight = PER_SHEET * height + (PER_SHEET - 1) * rowGap;
  const top = Math.max(0, (297 - blockHeight) / 2);
  const columnGap = Math.max(0, Math.min(COLUMN_GAP_MM, 210 - 2 * width - 10));
  const left = Math.max(0, (210 - 2 * width - columnGap) / 2);

  return (
    <div className="min-h-full flex-1 bg-gray-200 print:bg-white">
      <style>{`@page { size: 210mm 297mm; margin: 0; } @media print { html, body { width: auto; } }`}</style>
      <SheetToolbar
        ids={published.map((c) => c.id)}
        certCount={published.length}
        sheetCount={sheets.length}
        skipped={skipped.map((c) => c.certificateNumber ?? `${c.specimenName} (draft)`)}
        missing={requested.length - ordered.length}
      />
      <div className="flex flex-col items-center gap-6 py-8 print:block print:gap-0 print:p-0">
        {sheets.map((sheet, i) => (
          <div
            key={i}
            className="a4-sheet flex flex-col bg-white shadow-md"
            style={{ width: "210mm", height: "297mm", padding: `${top}mm ${left}mm 0`, gap: `${rowGap}mm`, boxSizing: "border-box" }}
          >
            {sheet.map((cert) => (
              <div key={cert.certificateNumber ?? cert.specimenName} className="flex shrink-0" style={{ gap: `${columnGap}mm` }}>
                <CardFront cert={cert} lab={lab} logoUrl={logo} widthMm={width} heightMm={height} />
                <CardBack cert={cert} lab={lab} logoUrl={logo} widthMm={width} heightMm={height} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
