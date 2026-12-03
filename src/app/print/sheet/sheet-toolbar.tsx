"use client";

import Link from "next/link";
import { recordSheetPrintAction } from "./actions";

export function SheetToolbar({
  ids,
  certCount,
  sheetCount,
  skipped,
  missing,
}: {
  ids: string[];
  certCount: number;
  sheetCount: number;
  /** Selected certificates left off because they are not published. */
  skipped: string[];
  /** Selected ids that no longer exist. */
  missing: number;
}) {
  return (
    <div className="no-print sticky top-0 z-10 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
        <Link href="/admin/certificates" className="btn-secondary">
          ← Back
        </Link>
        <span className="text-sm">
          {certCount} {certCount === 1 ? "certificate" : "certificates"} on {sheetCount} A4 {sheetCount === 1 ? "sheet" : "sheets"}
        </span>
        {certCount > 0 && (
          <button
            type="button"
            className="btn-primary"
            onClick={async () => {
              await recordSheetPrintAction(ids).catch(() => undefined);
              window.print();
            }}
          >
            Print / Save as PDF
          </button>
        )}
        {(skipped.length > 0 || missing > 0) && (
          <p role="alert" className="w-full rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {skipped.length > 0 && <>Left out because they are not published: {skipped.join(", ")}. </>}
            {missing > 0 && <>{missing} selected {missing === 1 ? "certificate was" : "certificates were"} not found.</>}
          </p>
        )}
        {certCount === 0 ? (
          <p className="w-full text-sm text-muted">No published certificates selected. Go back and tick the certificates to print.</p>
        ) : (
          <p className="w-full text-xs text-muted">
            Each row is one certificate: front on the left, back on the right. In the print dialog choose{" "}
            <strong>Paper: A4</strong>, <strong>Margins: None</strong> and <strong>Scale: 100% / Actual size</strong> (not
            “Fit to page”), so the cards print at their true size.
          </p>
        )}
      </div>
    </div>
  );
}
