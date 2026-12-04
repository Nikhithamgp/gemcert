/* eslint-disable @next/next/no-img-element -- print layouts need plain <img> with exact mm sizing */
import type { CertificateStatus } from "@/generated/prisma/enums";
import type { PublicLabInfo } from "@/lib/settings";
import { cardTheme } from "@/lib/card-colors";
import { cardBodyFont, cardDisplayFont } from "./card-fonts";

export type PrintableCertificate = {
  status: CertificateStatus;
  certificateNumber: string | null;
  specimenName: string;
  properties: [label: string, value: string][];
  /** Card front rows: "Gems Report" (description) and "Tests Made". */
  cardSections: { report: [label: string, value: string][]; tests: [label: string, value: string][] };
  comments: string | null;
  imageUrl: string | null;
  issuedAt: string | null;
  verifyUrl: string | null;
  /** False = this certificate is printed without a QR code. */
  showQr: boolean;
  qrSvg: string | null;
  isDemo: boolean;
  /** Card header colour key (see card-colors.ts); null = shop default. */
  cardColor: string | null;
};

type Props = { cert: PrintableCertificate; lab: PublicLabInfo; logoUrl: string | null };

function watermark(cert: PrintableCertificate) {
  if (cert.status === "DRAFT") return "DRAFT – NOT VALID";
  if (cert.status === "VOIDED") return "VOID";
  if (cert.status === "SUPERSEDED") return "SUPERSEDED";
  if (cert.isDemo) return "DEMO";
  return null;
}

function Watermark({ text, sizeEm = 2.6 }: { text: string | null; sizeEm?: number }) {
  if (!text) return null;
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden>
      <span style={{ fontSize: `${sizeEm}em` }} className="-rotate-[20deg] font-black tracking-widest whitespace-nowrap text-red-600/25">{text}</span>
    </div>
  );
}

function Qr({ cert, sizeEm }: { cert: PrintableCertificate; sizeEm: number }) {
  if (!cert.showQr) return null;
  if (!cert.qrSvg) {
    return (
      <div
        className="flex items-center justify-center border border-dashed border-gray-400 text-center leading-tight text-gray-500"
        style={{ width: `${sizeEm}em`, height: `${sizeEm}em` }}
      >
        {/* Shrink only the label, so the box previews the real QR size. */}
        <span className="text-[0.55em]">QR code is generated on publish</span>
      </div>
    );
  }
  return (
    <div
      className="[&>svg]:block [&>svg]:h-full [&>svg]:w-full [&>svg]:[shape-rendering:crispEdges]"
      style={{ width: `${sizeEm}em`, height: `${sizeEm}em` }}
      dangerouslySetInnerHTML={{ __html: cert.qrSvg }}
    />
  );
}

/** Staff-only signature image URL (see /api/admin/signature). */
const signatureSrc = (lab: PublicLabInfo) => (lab.hasSignature ? `/api/admin/signature?v=${lab.logoVersion}` : null);

const qualificationLines = (lab: PublicLabInfo) =>
  (lab.signatoryQualifications ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/** Signature, line, name, title and qualifications, centred. Renders nothing if none are set. */
function Signature({ lab, className = "" }: { lab: PublicLabInfo; className?: string }) {
  const src = signatureSrc(lab);
  const quals = qualificationLines(lab);
  if (!src && !lab.signatoryName && !lab.signatoryTitle && quals.length === 0) return null;
  return (
    <div className={`flex w-full flex-col items-center text-center leading-tight ${className}`}>
      <div className="flex h-[3.4em] w-full items-end justify-center border-b border-gray-700">
        {src && <img src={src} alt="Signature" className="max-h-full max-w-full object-contain" />}
      </div>
      {lab.signatoryName && <div className="mt-[0.15em] text-[0.88em] font-bold">{lab.signatoryName}</div>}
      {lab.signatoryTitle && <div className="text-[0.7em] font-semibold">{lab.signatoryTitle}</div>}
      {quals.map((q) => (
        <div key={q} className="text-[0.56em] text-gray-700">
          {q}
        </div>
      ))}
    </div>
  );
}

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "—";

// ---------------------------------------------------------------------------
// Card (front + back). Everything is sized in em, and the card's font size is
// derived from its height, so any configured card size keeps its proportions.
// Front layout: "Temple Black & Gold" design (frame + header in the card colour,
// gold accents, cream ground, right column: square photo, stone name under it, large QR; signature on the back).

/** Subtitle printed under the lab name on the card header. */
const CARD_SUBTITLE = "Gemstone Identification & Testing Laboratory";
/** Cream card background. */
const CARD_GROUND = "#fbf6ee";
/** Dark gold for small text on cream (the accent gold is too light to read or print there). */
const GOLD_TEXT = "#6b4f14";
/** Field labels and small print: black, so they survive inkjet printing. */
const LABEL_TEXT = "#000000";
/** Line spacing of the property rows. Higher = airier rows (rows then shrink a little to fit). */
const ROW_LINE_HEIGHT = 1.3;
/** Card height (em) left for the property rows once the section headings are placed. */
const ROWS_SPACE_EM = 12.6;
/** Largest size (em) of the property rows; fewer rows grow up to this. */
const ROW_MAX_EM = 1.3;
/** Row label (from cardSections) whose value is printed larger and in red. */
const CARAT_LABEL = "Carat Weight";
/** Red of the carat weight value: deep enough to print clearly. */
const CARAT_RED = "#c00000";
/** Condensed bold serif for the title and section headings (reference card style). */
const CONDENSED = { fontFamily: "var(--font-card-display)", fontVariationSettings: "'wdth' 75" } as const;
/** Width (em) of the right column: photo, stone name, QR. */
const SIDE_EM = 11;
/** Identification text size range (em): long stone names shrink, then wrap. */
const ID_MAX_EM = 1.6;
const ID_MIN_EM = 1.3;
/** QR size in em (≈ 16mm on a 54mm card, quiet zone included; modules ≈ 0.43mm). Smaller prints blurry. */
const QR_EM = 6.4;

/** Colours for a certificate card: the chosen card colour, kept dark enough to carry gold text. */
function cardPalette(cert: PrintableCertificate, lab: PublicLabInfo) {
  const theme = cardTheme(cert.cardColor, lab.primaryColor);
  const darkHeader = theme.text === "#ffffff";
  return {
    gold: lab.accentColor,
    // Frame and identification panel: the card colour, or the shop colour when the card colour is light (white / yellow).
    frame: darkHeader ? theme.bg : lab.primaryColor,
    headerBg: theme.bg,
    // Header text: white on dark card colours; the dark text colour on light ones (white / yellow). Rules stay gold.
    headerText: darkHeader ? "#ffffff" : theme.text,
    headerSubText: darkHeader ? "#ffffff" : theme.text,
    headerStrong: darkHeader ? "#ffffff" : theme.text,
  };
}

/** Centred section heading in capitals, with a gold rule on each side. */
function SectionLabel({ children, gold }: { children: React.ReactNode; gold: string }) {
  return (
    <div className="flex items-center gap-[0.45em]">
      <div className="h-[0.06em] flex-1" style={{ background: gold }} />
      <div className="text-[0.92em] font-extrabold tracking-[0.06em] whitespace-nowrap uppercase" style={{ ...CONDENSED, color: GOLD_TEXT }}>
        {children}
      </div>
      <div className="h-[0.06em] flex-1" style={{ background: gold }} />
    </div>
  );
}

function RowTable({ rows, rowEm }: { rows: [string, string][]; rowEm: number }) {
  return (
    <table className="w-full border-collapse" style={{ fontSize: `${rowEm}em`, lineHeight: ROW_LINE_HEIGHT }}>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <td className="w-0 pr-[0.3em] align-top whitespace-nowrap" style={{ color: LABEL_TEXT }}>
              {label}
            </td>
            <td className="w-0 pr-[0.45em] align-top" style={{ color: LABEL_TEXT }}>
              :
            </td>
            <td className="align-top font-bold">
              {/* Carat weight is the headline figure: larger, with tight leading so the row barely grows. */}
              {label === CARAT_LABEL ? <span style={{ fontSize: "1.4em", lineHeight: 0.95, color: CARAT_RED }}>{value}</span> : value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Signature image, line, name, title and qualifications (printed on the card back). Renders nothing if none are set. */
function CardSignature({ lab }: { lab: PublicLabInfo }) {
  const src = signatureSrc(lab);
  const quals = qualificationLines(lab);
  if (!src && !lab.signatoryName && !lab.signatoryTitle && quals.length === 0) return null;
  return (
    <div className="flex w-[13em] shrink-0 flex-col items-center text-center leading-[1.12] text-black">
      <div className="flex h-[3em] w-full items-end justify-center border-b-[0.08em] border-black">
        {src && <img src={src} alt="Signature" className="max-h-full max-w-full object-contain" />}
      </div>
      {lab.signatoryName && <div className="mt-[0.15em] text-[1.2em] font-bold">{lab.signatoryName}</div>}
      {lab.signatoryTitle && <div className="text-[1em] font-bold">{lab.signatoryTitle}</div>}
      {quals.map((q) => (
        <div key={q} className="text-[0.85em] font-bold">
          {q}
        </div>
      ))}
    </div>
  );
}

export function CardFront({ cert, lab, logoUrl, widthMm, heightMm }: Props & { widthMm: number; heightMm: number }) {
  const p = cardPalette(cert, lab);
  const { report, tests } = cert.cardSections;
  const rowCount = report.length + tests.length;
  // Shrink the rows a little when many fields are filled in, so everything fits.
  // Rows fill the space available at the chosen line spacing, up to ROW_MAX_EM.
  const rowEm = Math.min(ROW_MAX_EM, ROWS_SPACE_EM / (ROW_LINE_HEIGHT * Math.max(rowCount, 1)));
  // Keep the lab name on one line: longer names get a smaller size (≈ 0.52em per condensed capital).
  const titleEm = Math.min(1.9, 35 / Math.max(lab.labName.length, 1));
  // Fit the stone name on one line where possible (≈ 0.46em per bold serif character, with margin), else wrap at the minimum size.
  const idEm = Math.max(ID_MIN_EM, Math.min(ID_MAX_EM, (SIDE_EM - 0.4) / (0.46 * Math.max(cert.specimenName.length, 1))));
  return (
    <div
      className={`print-sheet relative flex flex-col overflow-hidden shadow-md ${cardDisplayFont.variable} ${cardBodyFont.variable}`}
      style={{
        width: `${widthMm}mm`,
        height: `${heightMm}mm`,
        fontSize: `${heightMm * 0.046}mm`,
        lineHeight: 1.2,
        background: CARD_GROUND,
        color: "#1c1814",
        border: `0.3em solid ${p.frame}`,
        borderRadius: "0.6em",
        fontFamily: "var(--font-card-body), 'Times New Roman', serif",
      }}
    >
      <div className="pointer-events-none absolute inset-[0.22em] z-10 rounded-[0.35em]" style={{ border: `0.06em solid ${p.gold}` }} />

      {/* Header: logo, lab name + subtitle, report number */}
      <div className="flex h-[4.5em] shrink-0 items-center gap-[0.55em] pr-[0.8em] pl-[0.55em]" style={{ background: p.headerBg, color: p.headerText }}>
        {logoUrl && <img src={logoUrl} alt="" className="h-[4em] w-[4.2em] shrink-0 object-contain" />}
        <div className="flex min-w-0 flex-1 flex-col items-center overflow-hidden">
          <div
            className="font-extrabold tracking-[0.01em] whitespace-nowrap uppercase"
            style={{ fontFamily: "var(--font-card-display)", fontVariationSettings: "'wdth' 62.5", fontSize: `${titleEm}em`, lineHeight: 1.05 }}
          >
            {lab.labName}
          </div>
          {/* Bold, no side rules: thin text on the coloured band disappears on paper. */}
          <div className="mt-[0.15em] text-[0.92em] font-bold whitespace-nowrap" style={{ color: p.headerSubText }}>
            {CARD_SUBTITLE}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-[0.05em] border-l pl-[0.5em]" style={{ borderColor: "rgba(201,162,75,0.5)" }}>
          <div className="text-[0.8em] font-bold tracking-[0.06em]" style={{ color: p.headerStrong }}>
            REPORT NO.
          </div>
          <div className="text-[1em] font-bold whitespace-nowrap" style={{ ...CONDENSED, color: p.headerStrong }}>
            {cert.certificateNumber ?? "— draft —"}
          </div>
        </div>
      </div>
      <div className="h-[0.12em] shrink-0" style={{ background: p.gold }} />

      <div className="flex min-h-0 flex-1 gap-[0.75em] pt-[0.32em] pr-[0.9em] pb-[0.32em] pl-[0.95em]">
        {/* Left: properties. (Identification is under the photo; the signatory block is on the back.) */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 flex-col gap-[0.08em]">
            {report.length > 0 && (
              <>
                <SectionLabel gold={p.gold}>GEMS REPORT</SectionLabel>
                <RowTable rows={report} rowEm={rowEm} />
              </>
            )}
            {tests.length > 0 && (
              <div className="mt-[0.15em] flex flex-col gap-[0.08em]">
                <SectionLabel gold={p.gold}>TESTS MADE</SectionLabel>
                <RowTable rows={tests} rowEm={rowEm} />
              </div>
            )}
          </div>
        </div>

        {/* Right: square photo, stone name under it, large QR at the bottom.
            The photo takes whatever height is left, so a two-line stone name makes it a little smaller. */}
        <div className="flex shrink-0 flex-col items-center gap-[0.25em]" style={{ width: `${SIDE_EM}em` }}>
          <div className="flex min-h-0 w-full flex-1 items-start justify-center">
            <div
              className="box-border flex aspect-square h-full max-w-full items-center justify-center overflow-hidden bg-white"
              style={{ border: `0.08em solid ${p.gold}` }}
            >
              {cert.imageUrl ? (
                <img src={cert.imageUrl} alt={cert.specimenName} className="h-full w-full object-contain" />
              ) : (
                <span className="text-[0.55em] text-gray-400">No photo</span>
              )}
            </div>
          </div>
          <div className="flex w-full shrink-0 flex-col items-center text-center">
            <div className="w-full leading-[1.05] font-bold" style={{ fontSize: `${idEm}em`, color: "#000000", overflowWrap: "anywhere" }}>
              {cert.specimenName}
            </div>
          </div>
          {cert.showQr && (
            <div className="flex flex-col items-center gap-[0.05em]">
              <Qr cert={cert} sizeEm={QR_EM} />
              <div className="text-[0.48em] font-bold tracking-[0.08em] whitespace-nowrap" style={{ color: LABEL_TEXT }}>
                SCAN TO VERIFY
              </div>
            </div>
          )}
        </div>
      </div>

      <Watermark text={watermark(cert)} />
    </div>
  );
}

const CARD_BACK_IMAGE = "/card-back-navaratna.jpg";
/** Lower = lighter print / less ink (0–1). */
const CARD_BACK_IMAGE_OPACITY = 0.45;

export function CardBack({ cert, lab, widthMm, heightMm }: Props & { widthMm: number; heightMm: number }) {
  const contact = [lab.phone, lab.email, lab.website].filter(Boolean).join(" · ");
  const p = cardPalette(cert, lab);
  return (
    <div
      className={`print-sheet relative flex flex-col overflow-hidden bg-white text-black shadow-md ${cardDisplayFont.variable} ${cardBodyFont.variable}`}
      style={{
        width: `${widthMm}mm`,
        height: `${heightMm}mm`,
        fontSize: `${heightMm * 0.046}mm`,
        lineHeight: 1.25,
        border: `0.3em solid ${p.frame}`,
        borderRadius: "0.6em",
        fontFamily: "var(--font-card-body), 'Times New Roman', serif",
      }}
    >
      <div className="pointer-events-none absolute inset-[0.22em] z-10 rounded-[0.35em]" style={{ border: `0.06em solid ${p.gold}` }} />
      {/* Header: certificate number */}
      <div
        className="flex items-center justify-between gap-[0.5em] px-[0.8em] py-[0.35em]"
        style={{ background: p.headerBg, color: p.headerText, borderBottom: `0.12em solid ${p.gold}` }}
      >
        <span className="text-[1.15em] font-bold tracking-[0.06em] uppercase" style={{ color: p.headerStrong }}>
          Report No.
        </span>
        <span className="text-[1.6em] leading-[1.1] font-bold" style={{ ...CONDENSED, color: p.headerStrong }}>
          {cert.certificateNumber ?? "— draft —"}
        </span>
      </div>

      {/* Middle: faded pendant picture (soft edges, saves ink) on the left, signatory block on the right. */}
      <div className="flex min-h-0 flex-1 items-center justify-evenly gap-[0.5em] bg-white px-[0.8em] py-[0.3em]">
        <img
          src={CARD_BACK_IMAGE}
          alt="Navaratna pendant"
          className="h-full max-w-[45%] min-w-0 object-contain"
          style={{
            opacity: CARD_BACK_IMAGE_OPACITY,
            maskImage: "radial-gradient(ellipse 50% 50% at center, #000 60%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 50% 50% at center, #000 60%, transparent 100%)",
          }}
        />
        <CardSignature lab={lab} />
      </div>

      {/* Footer: shop name, address (large and bold so it reads easily), contact, verification link */}
      <div className="flex flex-col items-center gap-[0.1em] px-[0.8em] pt-[0.3em] pb-[0.4em] text-center leading-[1.15] text-black" style={{ borderTop: `0.1em solid ${p.gold}` }}>
        <div className="text-[1.15em] font-extrabold uppercase" style={{ ...CONDENSED, color: p.frame }}>
          {lab.labName}
        </div>
        {lab.addressLine && (
          <div className="flex items-start justify-center gap-[0.25em] text-[1.12em] font-bold">
            <svg viewBox="0 0 24 24" className="mt-[0.1em] h-[0.95em] w-[0.95em] shrink-0" fill={p.frame} aria-hidden>
              <path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
            </svg>
            <span>{lab.addressLine}</span>
          </div>
        )}
        {contact && <div className="text-[1em] font-bold">{contact}</div>}
        <div className="text-[0.88em] font-bold break-all">
          <span className="font-bold">Verify: </span>
          {cert.verifyUrl ?? "(assigned on publish)"}
        </div>
        {(lab.cardFooterText || lab.disclaimerText) && (
          <div className="text-[0.55em] text-gray-700">{lab.cardFooterText ?? lab.disclaimerText}</div>
        )}
      </div>
      <Watermark text={watermark(cert)} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// A4 report

export function A4Certificate({ cert, lab, logoUrl }: Props) {
  const contact = [lab.addressLine, lab.phone, lab.email, lab.website].filter(Boolean).join(" · ");
  return (
    <div
      className="print-sheet relative flex flex-col overflow-hidden bg-white text-black shadow-md"
      style={{ width: "210mm", height: "297mm", padding: "16mm 16mm 12mm", fontSize: "10.5pt", lineHeight: 1.35 }}
    >
      <header className="flex items-center gap-4 border-b-4 pb-4" style={{ borderColor: lab.primaryColor }}>
        {logoUrl && <img src={logoUrl} alt="" className="h-[22mm] w-auto object-contain" />}
        <div className="flex-1">
          <div className="text-[20pt] font-bold" style={{ color: lab.primaryColor }}>
            {lab.labName}
          </div>
          {lab.tagline && <div className="text-gray-700">{lab.tagline}</div>}
          {contact && <div className="mt-1 text-[8.5pt] text-gray-600">{contact}</div>}
        </div>
      </header>

      <div className="mt-6 flex items-end justify-between">
        <div>
          <div className="text-[9pt] tracking-[0.2em] text-gray-500 uppercase">Gemstone Identification Report</div>
          <div className="mt-1 font-serif text-[22pt] leading-tight">{cert.specimenName}</div>
        </div>
        <div className="text-right">
          <div className="text-[9pt] text-gray-500">Certificate No.</div>
          <div className="font-mono text-[14pt] font-bold">{cert.certificateNumber ?? "— draft —"}</div>
          <div className="text-[9pt] text-gray-600">Issued {fmtDate(cert.issuedAt)}</div>
        </div>
      </div>

      <div className="mt-6 flex gap-8">
        <div className="flex h-[75mm] w-[75mm] shrink-0 items-center justify-center overflow-hidden rounded border border-gray-200 bg-gray-50">
          {cert.imageUrl ? (
            <img src={cert.imageUrl} alt={cert.specimenName} className="h-full w-full object-contain" />
          ) : (
            <span className="text-gray-400">No photo</span>
          )}
        </div>
        <table className="flex-1 self-start">
          <tbody>
            {cert.properties.map(([label, value]) => (
              <tr key={label} className="border-b border-gray-200">
                <td className="py-[2mm] pr-4 text-gray-600">{label}</td>
                <td className="py-[2mm] font-semibold">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {cert.comments && (
        <section className="mt-6">
          <h3 className="text-[9pt] tracking-wider text-gray-500 uppercase">Comments</h3>
          <p className="mt-1 whitespace-pre-line">{cert.comments}</p>
        </section>
      )}

      <div className="mt-auto flex items-end gap-6 border-t border-gray-300 pt-5">
        <Qr cert={cert} sizeEm={9.2 /* ≈ 34mm at 10.5pt */} />
        <div className="flex-1 text-[9pt]">
          <div className="font-semibold" style={{ color: lab.primaryColor }}>
            Verify online
          </div>
          <p>
            {cert.showQr ? "Scan the QR code or visit" : "Visit"} the address below to confirm this report against the
            laboratory&apos;s records.
          </p>
          <p className="mt-1 font-mono text-[8.5pt] break-all">{cert.verifyUrl ?? "(assigned on publish)"}</p>
        </div>
        <div className="w-[60mm] text-[14pt]">
          <Signature lab={lab} />
        </div>
      </div>
      {lab.disclaimerText && <p className="mt-4 text-[7.5pt] leading-snug text-gray-500">{lab.disclaimerText}</p>}
      <Watermark text={watermark(cert)} sizeEm={6} />
    </div>
  );
}
