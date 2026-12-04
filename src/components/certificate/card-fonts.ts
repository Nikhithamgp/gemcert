import { Noto_Serif, Tinos } from "next/font/google";

/**
 * Headings on the printed card: Noto Serif with the width axis, used condensed
 * (font-variation-settings 'wdth' 62.5–75) for the tall, narrow bold title look.
 */
export const cardDisplayFont = Noto_Serif({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-card-display",
});

/** Body text on the printed card: Tinos, a Times New Roman–style serif. */
export const cardBodyFont = Tinos({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-card-body",
});
