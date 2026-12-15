"use client";

import { useState } from "react";
import { type CatalogueItem, whatsappLink } from "@/lib/site";
import { BeadsIcon, Pearl } from "@/components/site/icons";

const ALL = "All";

/**
 * Browsable grid of stock pieces with type filters, used by /pearls and /beads.
 * `types` sets the filter order and the blurb shown for each; a type used by an
 * item but missing from `types` still gets a filter, after the listed ones.
 */
export function Catalogue({
  items,
  types = [],
  noun,
  placeholder,
}: {
  items: CatalogueItem[];
  types?: { name: string; blurb: string }[];
  /** Singular, lower case, e.g. "pearl"; used in the filter's accessible label. */
  noun: string;
  placeholder: "pearl" | "beads";
}) {
  const [filter, setFilter] = useState(ALL);

  // Only offer filters for types that actually have pieces in stock.
  const names = [
    ...types.map((t) => t.name).filter((n) => items.some((i) => i.type === n)),
    ...items.map((i) => i.type).filter((n, k, all) => all.indexOf(n) === k && !types.some((t) => t.name === n)),
  ];
  const shown = filter === ALL ? items : items.filter((i) => i.type === filter);
  const blurb = types.find((t) => t.name === filter)?.blurb;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-lg border border-border bg-surface px-6 py-14 text-center">
        <Placeholder kind={placeholder} />
        <p className="font-display mt-5 text-[26px] leading-tight text-brand-deep">Photos coming soon</p>
        <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">
          We&apos;re photographing our stock. Message us on WhatsApp and we&apos;ll share what we have today.
        </p>
      </div>
    );
  }

  return (
    <div>
      {names.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label={`Filter by ${noun} type`} className="flex flex-wrap gap-2">
            {[ALL, ...names].map((name) => {
              const on = name === filter;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(name)}
                  className={`min-h-11 cursor-pointer rounded-full border px-[18px] text-sm font-semibold transition-colors ${
                    on
                      ? "border-brand-deep bg-brand-deep text-on-dark"
                      : "border-border bg-surface text-brand-deep hover:border-brand"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
          <p className="text-sm text-muted" aria-live="polite">
            Showing {shown.length} {shown.length === 1 ? "piece" : "pieces"}
          </p>
        </div>
      )}

      {blurb && <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-muted">{blurb}</p>}

      <ul className="mt-7 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((item, i) => (
          <CatalogueCard key={`${item.type}-${item.name}-${i}`} item={item} eager={i < 4} placeholder={placeholder} />
        ))}
      </ul>
    </div>
  );
}

function Placeholder({ kind }: { kind: "pearl" | "beads" }) {
  return kind === "pearl" ? <Pearl className="h-12 w-12" /> : <BeadsIcon className="h-12 w-20" />;
}

function CatalogueCard({
  item,
  eager,
  placeholder,
}: {
  item: CatalogueItem;
  eager: boolean;
  placeholder: "pearl" | "beads";
}) {
  const [photo, setPhoto] = useState(0);
  const images = item.images ?? [];
  const details = [item.size, item.shape, item.form].filter(Boolean).join(" · ");

  return (
    <li className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-shadow hover:shadow-md">
      <div className="relative overflow-hidden">
        {images.length > 0 ? (
          <img
            src={images[photo]}
            alt={images.length > 1 ? `${item.name}, photo ${photo + 1} of ${images.length}` : item.name}
            loading={eager ? "eager" : "lazy"}
            className="aspect-[3/4] w-full bg-sand object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex aspect-[3/4] w-full items-center justify-center bg-sand">
            <Placeholder kind={placeholder} />
          </div>
        )}
        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-1 flex justify-center">
            {images.map((src, n) => (
              <button
                key={src}
                type="button"
                onClick={() => setPhoto(n)}
                aria-label={`Show photo ${n + 1} of ${images.length}`}
                aria-pressed={n === photo}
                className="flex h-8 w-8 cursor-pointer items-center justify-center"
              >
                <span
                  className={`block h-2.5 w-2.5 rounded-full border border-white shadow ${
                    n === photo ? "bg-white" : "bg-white/40"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <p className="text-[11px] font-bold tracking-[0.2em] text-gold-ink uppercase">{item.type}</p>
        <h2 className="font-display text-[20px] leading-tight text-brand-deep sm:text-[22px]">{item.name}</h2>
        {details && <p className="text-sm text-muted">{details}</p>}
        <p className="mt-1 text-[15px] font-bold text-foreground">{item.price ?? "Price on request"}</p>
        <a
          href={whatsappLink(
            `Hello, I am interested in ${item.name}${details ? ` (${details})` : ""}. Please share photos and the price.`,
          )}
          className="mt-auto pt-2.5 text-sm font-bold text-brand hover:text-gold-ink"
        >
          Enquire on WhatsApp →
        </a>
      </div>
    </li>
  );
}
