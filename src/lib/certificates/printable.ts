import "server-only";
import type { PrintableCertificate } from "@/components/certificate/certificate-print";
import { qrSvg } from "@/lib/qr";
import { displayDecimal, formatDimensions, type CertificateRow } from "./serialize";

/** Ordered label/value pairs shown on cards, reports and the public page. Blank values are omitted. */
export function propertyRows(c: Pick<
  CertificateRow,
  "weightCt" | "colour" | "shapeCut" | "lengthMm" | "widthMm" | "depthMm" | "hardness" | "specificGravity" | "refractiveIndex" | "treatment" | "origin"
>): [string, string][] {
  const rows: [string, string | null][] = [
    ["Weight", `${displayDecimal(c.weightCt)} ct`],
    ["Colour", c.colour],
    ["Shape & cut", c.shapeCut],
    ["Dimensions", formatDimensions(c)],
    ["Hardness", c.hardness ? `${c.hardness} (Mohs)` : null],
    ["Specific gravity", c.specificGravity],
    ["Refractive index", c.refractiveIndex],
    ["Treatment", c.treatment],
    ["Origin", c.origin],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}

type CardRowSource = Parameters<typeof propertyRows>[0];

/** Card front rows, split into the "Gems Report" (description) and "Tests Made" sections. Blank values are omitted. */
export function cardSections(c: CardRowSource): { report: [string, string][]; tests: [string, string][] } {
  const keep = (rows: [string, string | null][]) => rows.filter((r): r is [string, string] => Boolean(r[1]));
  return {
    report: keep([
      ["Carat Weight", `${displayDecimal(c.weightCt)} ct`],
      ["Shape/Cut", c.shapeCut],
      ["Colour", c.colour],
      ["Dimensions", formatDimensions(c)],
      ["Treatment", c.treatment],
      ["Origin", c.origin],
    ]),
    tests: keep([
      ["Refractive Index (R.I)", c.refractiveIndex],
      ["Specific Gravity (S.G)", c.specificGravity],
      ["Hardness", c.hardness],
    ]),
  };
}

export async function toPrintable(c: CertificateRow & { updatedAt: Date }): Promise<PrintableCertificate> {
  return {
    status: c.status,
    certificateNumber: c.certificateNumber,
    specimenName: c.specimenName,
    properties: propertyRows(c),
    cardSections: cardSections(c),
    comments: c.comments,
    imageUrl: c.imageObjectKey ? `/api/admin/certificates/${c.id}/image?v=${c.updatedAt.getTime()}` : null,
    issuedAt: c.issuedAt?.toISOString() ?? null,
    verifyUrl: c.verifyUrl,
    showQr: c.showQr,
    qrSvg: c.showQr && c.verifyUrl ? await qrSvg(c.verifyUrl, "#000000", 2) : null,
    isDemo: c.isDemo,
    cardColor: c.cardColor,
  };
}

/** URL of a logo uploaded in Shop settings, or null if none was uploaded. */
export function uploadedLogoUrl(lab: { hasLogo: boolean; logoVersion: number }) {
  return lab.hasLogo ? `/api/public/logo?v=${lab.logoVersion}` : null;
}

/** Staff-only URL of the uploaded signature, or null if none was uploaded. */
export function signatureUrl(lab: { hasSignature: boolean; logoVersion: number }) {
  return lab.hasSignature ? `/api/admin/signature?v=${lab.logoVersion}` : null;
}

/** Logo for cards and pages: the uploaded one, else the shop's built-in logo. */
export function logoUrl(lab: { hasLogo: boolean; logoVersion: number }): string {
  return uploadedLogoUrl(lab) ?? "/logo.png";
}
