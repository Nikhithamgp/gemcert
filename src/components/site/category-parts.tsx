import Link from "next/link";

/** Intro text: blank lines split it into paragraphs. */
export function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Home / Collection / …trail; the last entry is the current page. */
export function Breadcrumb({ trail }: { trail: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <Link href="/" className="hover:text-brand">
        Home
      </Link>
      <span className="mx-2">/</span>
      <Link href="/#collection" className="hover:text-brand">
        Collection
      </Link>
      {trail.map((t, i) => (
        <span key={t.name}>
          <span className="mx-2">/</span>
          {t.href && i < trail.length - 1 ? (
            <Link href={t.href} className="hover:text-brand">
              {t.name}
            </Link>
          ) : (
            <span className="text-brand-deep">{t.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
