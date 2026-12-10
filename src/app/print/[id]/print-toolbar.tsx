"use client";

import { useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import { recordPrintAction } from "./actions";

/** Resolution of the downloaded card images. 600 dpi keeps small text and the QR sharp. */
const EXPORT_DPI = 600;

type Side = "front" | "back";

/** Saves one side of the standard-size card (rendered off-screen by the page) as a PNG. */
async function downloadCard(side: Side, fileBase: string) {
  const card = document.getElementById(`card-export-${side}`)?.firstElementChild;
  if (!(card instanceof HTMLElement)) throw new Error("Card not found");
  await document.fonts.ready;
  const dataUrl = await toPng(card, {
    pixelRatio: EXPORT_DPI / 96,
    backgroundColor: "#ffffff",
    style: { boxShadow: "none" },
  });
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${fileBase}-${side}.png`;
  a.click();
}

export function PrintToolbar({
  id,
  format,
  isDraft,
  cardLabel,
  fileBase,
}: {
  id: string;
  format: "CARD" | "A4";
  isDraft: boolean;
  cardLabel: string;
  fileBase: string;
}) {
  const [busy, setBusy] = useState<Side | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onDownload(side: Side) {
    setBusy(side);
    setError(null);
    try {
      if (side === "front") await recordPrintAction(id, "CARD").catch(() => undefined);
      await downloadCard(side, fileBase);
    } catch {
      setError("Could not create the card image. Reload the page and try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="no-print sticky top-0 z-10 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
        <Link href={`/admin/certificates/${id}`} className="btn-secondary">
          ← Back
        </Link>
        <div role="group" aria-label="Print format" className="flex overflow-hidden rounded-md border border-border">
          <Link
            href={`/print/${id}?format=CARD`}
            className={`px-3 py-2 text-sm ${format === "CARD" ? "bg-brand text-white" : "bg-surface"}`}
            aria-current={format === "CARD" ? "page" : undefined}
          >
            Card ({cardLabel})
          </Link>
          <Link
            href={`/print/${id}?format=A4`}
            className={`px-3 py-2 text-sm ${format === "A4" ? "bg-brand text-white" : "bg-surface"}`}
            aria-current={format === "A4" ? "page" : undefined}
          >
            A4 paper
          </Link>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={async () => {
            await recordPrintAction(id, format).catch(() => undefined);
            window.print();
          }}
        >
          {isDraft ? "Print proof" : "Print / Save as PDF"}
        </button>
        {format === "CARD" && (
          <>
            <button type="button" className="btn-secondary" disabled={busy !== null} onClick={() => onDownload("front")}>
              {busy === "front" ? "Preparing…" : "Download card front"}
            </button>
            <button type="button" className="btn-secondary" disabled={busy !== null} onClick={() => onDownload("back")}>
              {busy === "back" ? "Preparing…" : "Download card back"}
            </button>
          </>
        )}
        {error && (
          <p role="alert" className="w-full text-sm text-danger">
            {error}
          </p>
        )}
        <p className="w-full text-xs text-muted">
          In the print dialog choose <strong>Margins: None</strong> and <strong>Scale: 100% / Actual size</strong> so the
          card and QR print at the true size. Choose “Save as PDF” as the printer to download a PDF.
          {format === "CARD" && " The card prints as two pages: front, then back (for duplex card printers)."}
        </p>
        {format === "CARD" && (
          <p className="w-full text-xs text-muted">
            <strong>Printing on a PVC card (Epson):</strong> download the front and back (standard card size, 85.6×54 mm),
            open <strong>Epson Photo+</strong>, choose the <strong>ID card</strong> layout, add the front image and print
            using the card tray. Then turn the card over and print the back image the same way.
          </p>
        )}
      </div>
    </div>
  );
}
