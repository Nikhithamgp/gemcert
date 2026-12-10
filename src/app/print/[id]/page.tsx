import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/dal";
import { getCertificateForAdmin } from "@/lib/certificates/queries";
import { logoUrl, toPrintable } from "@/lib/certificates/printable";
import { getLabSettings, publicLabInfo } from "@/lib/settings";
import { A4Certificate, CardBack, CardFront } from "@/components/certificate/certificate-print";
import { PrintToolbar } from "./print-toolbar";

export const metadata: Metadata = { title: "Print certificate", robots: { index: false } };

/** Standard PVC / ID card size (ISO/IEC 7810 ID-1, "CR80"), used for the downloaded card images. */
const PVC_CARD_MM = { width: 85.6, height: 54 };

export default async function PrintPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ format?: string }>;
}) {
  await requirePermission("certificate:print");
  const { id } = await params;
  const { format: rawFormat } = await searchParams;
  const cert = await getCertificateForAdmin(id);
  if (!cert) notFound();

  const settings = await getLabSettings();
  const lab = publicLabInfo(settings);
  const printable = await toPrintable(cert);
  const logo = logoUrl(lab);
  const format = rawFormat === "A4" || rawFormat === "CARD" ? rawFormat : (cert.printFormat ?? settings.defaultPrintFormat);
  const width = Number(settings.cardWidthMm);
  const height = Number(settings.cardHeightMm);
  const pageSize = format === "A4" ? "210mm 297mm" : `${width}mm ${height}mm`;

  return (
    <div className="min-h-full flex-1 bg-gray-200 print:bg-white">
      {/* Exact physical page size for the chosen format. */}
      <style>{`@page { size: ${pageSize}; margin: 0; } @media print { html, body { width: auto; } }`}</style>
      <PrintToolbar
        id={cert.id}
        format={format}
        isDraft={cert.status === "DRAFT"}
        cardLabel={`${width}×${height} mm`}
        fileBase={cert.certificateNumber ?? "card"}
      />
      {format === "CARD" && (
        // Off-screen copies at the standard PVC card size (CR80), captured by the
        // "Download card" buttons for printing from Epson Photo+. Never printed.
        <div aria-hidden className="no-print pointer-events-none fixed top-0 -left-[10000px]">
          <div id="card-export-front" className="w-fit">
            <CardFront cert={printable} lab={lab} logoUrl={logo} widthMm={PVC_CARD_MM.width} heightMm={PVC_CARD_MM.height} />
          </div>
          <div id="card-export-back" className="w-fit">
            <CardBack cert={printable} lab={lab} logoUrl={logo} widthMm={PVC_CARD_MM.width} heightMm={PVC_CARD_MM.height} />
          </div>
        </div>
      )}
      <div className="flex flex-col items-center gap-6 py-8 print:block print:gap-0 print:p-0">
        {format === "A4" ? (
          <A4Certificate cert={printable} lab={lab} logoUrl={logo} />
        ) : (
          <>
            <CardFront cert={printable} lab={lab} logoUrl={logo} widthMm={width} heightMm={height} />
            <CardBack cert={printable} lab={lab} logoUrl={logo} widthMm={width} heightMm={height} />
          </>
        )}
      </div>
    </div>
  );
}
