"use client";

import { useState } from "react";

/**
 * Wraps the certificate table in a GET form to /print/sheet. Ticked rows are sent as
 * ?id=…&id=… (in table order); the sheet page puts 5 per A4 page and adds pages as needed.
 */
export function SheetSelection({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  const sheets = Math.ceil(count / 5);
  return (
    <form
      action="/print/sheet"
      method="get"
      target="_blank"
      onChange={(e) => setCount(e.currentTarget.querySelectorAll('input[name="id"]:checked').length)}
    >
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={count === 0}>
          {count === 0 ? "Print A4 sheet" : `Print A4 sheet (${count} selected · ${sheets} ${sheets === 1 ? "page" : "pages"})`}
        </button>
        <p className="text-sm text-muted">
          Tick published certificates to print them 5 per A4 page (front left, back right).
          {count > 0 && (
            <>
              {" "}
              <button
                type="button"
                className="text-brand underline"
                onClick={(e) => {
                  e.currentTarget.form?.querySelectorAll<HTMLInputElement>('input[name="id"]').forEach((i) => (i.checked = false));
                  setCount(0);
                }}
              >
                Clear selection
              </button>
            </>
          )}
        </p>
      </div>
      {children}
    </form>
  );
}
