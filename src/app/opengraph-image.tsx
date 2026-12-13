/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SHOP } from "@/lib/site";

// Preview image shown when the site link is shared on WhatsApp, Facebook, etc.
export const alt = SHOP.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: "0 80px",
          background: "#7a3f49",
          color: "#fbf3e4",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 340,
            height: 340,
            borderRadius: 32,
            background: "#fbf3e4",
            flexShrink: 0,
          }}
        >
          <img src={logoSrc} width={280} height={254} alt="" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{SHOP.shortName}</div>
          <div style={{ fontSize: 44, color: "#e8c77a" }}>{SHOP.tagline}</div>
          <div style={{ fontSize: 30, marginTop: 12 }}>Navaratna · Pearls · Gold · Rudraksha</div>
          <div style={{ fontSize: 30 }}>{`Warangal, Telangana · ${SHOP.phoneDisplay}`}</div>
        </div>
      </div>
    ),
    size,
  );
}
