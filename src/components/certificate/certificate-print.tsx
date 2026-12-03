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
      className="[&>svg]:block [&>svg]:h-full [&>svg]:w-full"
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
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "—";

// ---------------------------------------------------------------------------
// Card (front + back). Everything is sized in em, and the card's font size is
// derived from its height, so any configured card size keeps its proportions.
// Front layout: "Temple Black & Gold" design (frame + header in the card colour,
// gold accents, cream ground, arch photo frame, identification panel, QR, signature).

/** Subtitle printed under the lab name on the card header. */
const CARD_SUBTITLE = "Gemstone Identification & Testing Laboratory";
/** Cream card background. */
const CARD_GROUND = "#fbf6ee";
/** Darker gold for small text on cream (the accent gold is too light to read there). */
const GOLD_TEXT = "#8a6a24";
/** QR size in em (≈ 13mm on a 54mm card, quiet zone included). Bigger = easier to scan, less room for the gem name. */
const QR_EM = 5.3;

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

function SectionLabel({ children, gold }: { children: React.ReactNode; gold: string }) {
  return (
    <div className="flex items-center gap-[0.4em]">
      <div className="text-[0.62em] font-bold tracking-[0.18em] whitespace-nowrap" style={{ color: GOLD_TEXT, fontFamily: "var(--font-card-display)" }}>
        {children}
      </div>
      <div className="h-px flex-1" style={{ background: gold }} />
      <svg viewBox="0 0 20 16" className="h-[0.5em] w-[0.65em] shrink-0" aria-hidden>
        <path d="M2 5l4-4h8l4 4-8 10z" fill="none" stroke={gold} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function RowTable({ rows, rowEm }: { rows: [string, string][]; rowEm: number }) {
  return (
    <table className="w-full border-collapse" style={{ fontSize: `${rowEm}em`, lineHeight: 1.22 }}>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <td className="w-0 pr-[0.3em] align-top whitespace-nowrap" style={{ color: "#5b4f40" }}>
              {label}
            </td>
            <td className="w-0 pr-[0.45em] align-top" style={{ color: GOLD_TEXT }}>
              :
            </td>
            <td className="align-top font-bold">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Signature image, line, name, title (gold capitals) and qualifications. Renders nothing if none are set. */
function CardSignature({ lab }: { lab: PublicLabInfo }) {
  const src = signatureSrc(lab);
  const quals = qualificationLines(lab);
  if (!src && !lab.signatoryName && !lab.signatoryTitle && quals.length === 0) return null;
  return (
    <div className="flex w-[8.4em] shrink-0 flex-col items-center justify-end text-center leading-[1.12]">
      <div className="flex h-[2.3em] w-full items-end justify-center border-b-[0.06em]" style={{ borderColor: GOLD_TEXT }}>
        {src && <img src={src} alt="Signature" className="max-h-full max-w-full object-contain" />}
      </div>
      {lab.signatoryName && (
        <div className="mt-[0.12em] text-[0.78em] font-bold" style={{ fontFamily: "var(--font-card-display)" }}>
          {lab.signatoryName}
        </div>
      )}
      {lab.signatoryTitle && (
        <div className="text-[0.54em] font-bold tracking-[0.08em] uppercase" style={{ color: GOLD_TEXT }}>
          {lab.signatoryTitle}
        </div>
      )}
      {quals.map((q) => (
        <div key={q} className="text-[0.45em]" style={{ color: "#5b4f40" }}>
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
  const rowEm = rowCount <= 6 ? 0.8 : rowCount === 7 ? 0.72 : rowCount === 8 ? 0.65 : 0.58;
  // Keep the lab name on one line: longer names get a smaller size (≈ 0.68em per capital).
  const titleEm = Math.min(1.35, 33 / Math.max(lab.labName.length, 1));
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
        fontFamily: "var(--font-card-body), Georgia, serif",
      }}
    >
      <div className="pointer-events-none absolute inset-[0.22em] z-10 rounded-[0.35em]" style={{ border: `0.06em solid ${p.gold}` }} />

      {/* Header: logo, lab name + subtitle, report number */}
      <div className="flex h-[4em] shrink-0 items-center gap-[0.6em] pr-[0.85em] pl-[0.6em]" style={{ background: p.headerBg, color: p.headerText }}>
        {logoUrl && <img src={logoUrl} alt="" className="h-[3.3em] w-[3.5em] shrink-0 object-contain" />}
        <div className="flex min-w-0 flex-1 flex-col items-center">
          <div
            className="font-bold tracking-[0.07em] whitespace-nowrap uppercase"
            style={{ fontFamily: "var(--font-card-display)", fontSize: `${titleEm}em`, lineHeight: 1.05 }}
          >
            {lab.labName}
          </div>
          <div className="mt-[0.25em] flex items-center gap-[0.4em]">
            <div className="h-px w-[1.2em]" style={{ background: p.gold }} />
            <div className="text-[0.6em] tracking-[0.08em] whitespace-nowrap" style={{ color: p.headerSubText }}>
              {CARD_SUBTITLE}
            </div>
            <div className="h-px w-[1.2em]" style={{ background: p.gold }} />
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-[0.1em] border-l pl-[0.55em]" style={{ borderColor: "rgba(201,162,75,0.4)" }}>
          <div className="text-[0.46em] tracking-[0.15em]" style={{ color: p.headerText }}>
            REPORT NO.
          </div>
          <div className="text-[0.74em] font-bold whitespace-nowrap" style={{ color: p.headerStrong }}>
            {cert.certificateNumber ?? "— draft —"}
          </div>
        </div>
      </div>
      <div className="h-[0.12em] shrink-0" style={{ background: p.gold }} />

      <div className="flex min-h-0 flex-1 flex-col gap-[0.4em] px-[0.95em] pt-[0.45em] pb-[0.4em]">
        {/* Properties (left) and arch-framed photo (right) */}
        <div className="flex min-h-0 flex-1 gap-[0.8em]">
          <div className="flex min-w-0 flex-1 flex-col gap-[0.12em]">
            {report.length > 0 && (
              <>
                <SectionLabel gold={p.gold}>GEMS REPORT</SectionLabel>
                <RowTable rows={report} rowEm={rowEm} />
              </>
            )}
            {tests.length > 0 && (
              <div className="mt-[0.2em] flex flex-col gap-[0.12em]">
                <SectionLabel gold={p.gold}>TESTS MADE</SectionLabel>
                <RowTable rows={tests} rowEm={rowEm} />
              </div>
            )}
          </div>
          <div className="flex w-[6.6em] shrink-0 flex-col items-center">
            {/* Plain square photo box with a thin gold border. */}
            <div
              className="box-border flex aspect-square w-full items-center justify-center overflow-hidden bg-white"
              style={{ border: `0.08em solid ${p.gold}` }}
            >
              {cert.imageUrl ? (
                <img src={cert.imageUrl} alt={cert.specimenName} className="h-full w-full object-contain" />
              ) : (
                <span className="text-[0.55em] text-gray-400">No photo</span>
              )}
            </div>
          </div>
        </div>

        {/* Identification panel, QR, signature */}
        <div className="flex shrink-0 items-stretch gap-[0.6em]" style={{ height: `${QR_EM + 0.6}em` }}>
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <SectionLabel gold={p.gold}>IDENTIFICATION</SectionLabel>
            <div
              className="mt-[0.1em] text-[1.45em] leading-[1.1] font-bold italic"
              style={{ fontFamily: "var(--font-card-display)", color: "#000000", overflowWrap: "anywhere" }}
            >
              {cert.specimenName}
            </div>
          </div>
          {cert.showQr && (
            <div className="flex shrink-0 flex-col items-center justify-center gap-[0.1em]">
              <Qr cert={cert} sizeEm={QR_EM} />
              <div className="text-[0.4em] tracking-[0.1em] whitespace-nowrap" style={{ color: "#5b4f40" }}>
                SCAN TO VERIFY
              </div>
            </div>
          )}
          <CardSignature lab={lab} />
        </div>
      </div>

      {/* Footer: address and phone */}
      {(lab.addressLine || lab.phone) && (
        <div
          className="flex shrink-0 items-center justify-center gap-[0.35em] px-[0.8em] text-[0.58em] whitespace-nowrap"
          style={{ background: "#f1e6cf", borderTop: `0.1em solid ${p.gold}`, color: "#3a2f22", height: "2.3em" }}
        >
          <svg viewBox="0 0 24 24" className="h-[1.05em] w-[1.05em] shrink-0" fill="none" stroke={GOLD_TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          {lab.addressLine && <span className="truncate">{lab.addressLine}</span>}
          {lab.addressLine && lab.phone && <span style={{ color: p.gold }}>◆</span>}
          {lab.phone && <span>{lab.phone}</span>}
        </div>
      )}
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
        fontFamily: "var(--font-card-body), Georgia, serif",
      }}
    >
      <div className="pointer-events-none absolute inset-[0.22em] z-10 rounded-[0.35em]" style={{ border: `0.06em solid ${p.gold}` }} />
      {/* Header: certificate number */}
      <div
        className="flex items-center justify-between gap-[0.5em] px-[0.8em] py-[0.35em]"
        style={{ background: p.headerBg, color: p.headerText, borderBottom: `0.12em solid ${p.gold}` }}
      >
        <span className="text-[0.6em] tracking-[0.15em] uppercase">Report No.</span>
        <span className="text-[0.95em] font-bold" style={{ color: p.headerStrong }}>
          {cert.certificateNumber ?? "— draft —"}
        </span>
      </div>

      {/* Middle: pendant photo, centred. Faded on a white background with soft edges to save printer ink. */}
      <div className="flex min-h-0 flex-1 items-center justify-center bg-white">
        <img
          src={CARD_BACK_IMAGE}
          alt="Navaratna pendant"
          className="h-full w-auto object-contain"
          style={{
            opacity: CARD_BACK_IMAGE_OPACITY,
            maskImage: "radial-gradient(ellipse 50% 50% at center, #000 60%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 50% 50% at center, #000 60%, transparent 100%)",
          }}
        />
      </div>

      {/* Footer: verification + shop details */}
      <div className="border-t border-gray-200 px-[0.8em] py-[0.35em] text-center text-[0.5em] leading-tight text-gray-700">
        <div>
          <span className="font-semibold" style={{ color: lab.primaryColor }}>
            Verify:
          </span>{" "}
          <span className="font-mono break-all">{cert.verifyUrl ?? "(assigned on publish)"}</span>
        </div>
        <div className="mt-[0.15em]">
          <span className="font-semibold">{lab.labName}</span>
          {lab.addressLine && <> · {lab.addressLine}</>}
        </div>
        {contact && <div>{contact}</div>}
        {(lab.cardFooterText || lab.disclaimerText) && (
          <div className="mt-[0.15em] text-gray-500">{lab.cardFooterText ?? lab.disclaimerText}</div>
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
