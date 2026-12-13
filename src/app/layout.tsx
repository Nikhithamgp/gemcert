import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Mulish } from "next/font/google";
import { SHOP } from "@/lib/site";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

// All pages read live data (lab settings, certificate status, sessions).
export const dynamic = "force-dynamic";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-cormorant",
});
const body = Mulish({ subsets: ["latin"], display: "swap", variable: "--font-mulish" });

const DESCRIPTION = `Genuine gemstones, pearls, gold jewellery and Navaratna sets in Warangal. Verify your ${SHOP.shortName} gemstone certificate online.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SHOP.name, template: `%s · ${SHOP.shortName}` },
  description: DESCRIPTION,
  applicationName: SHOP.name,
  icons: { icon: "/logo-icon.png", apple: "/logo-icon.png" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SHOP.name,
    title: SHOP.name,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  // Paste the code from Google Search Console here if you verify with the HTML tag method.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#7a3f49",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full antialiased ${display.variable} ${body.variable}`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
