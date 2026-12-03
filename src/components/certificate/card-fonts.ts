import { Playfair_Display, PT_Serif } from "next/font/google";

/** Headings on the printed card (lab name, section labels, gem name). */
export const cardDisplayFont = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-card-display",
});

/** Body text on the printed card. */
export const cardBodyFont = PT_Serif({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-card-body",
});
