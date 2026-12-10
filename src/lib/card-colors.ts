/**
 * Header colours a certificate card can use, chosen per certificate from a dropdown.
 * Shared by the admin form (client) and the print layouts. `null` / "" = shop default
 * (the primary colour from Shop settings).
 *
 * To tweak a shade, change `bg` here. `text` is the header text colour that stays
 * readable on that background.
 *
 * Printers (inkjet especially) lay down more ink than the screen shows, so colours
 * print noticeably darker. Blue, brown, green, pink and red are therefore set a few
 * steps lighter and brighter than they should look in print; they still keep white
 * text at about 4:1 contrast or better. Don't darken them back to "look right" on screen.
 */
export const CARD_COLORS = [
  { value: "yellow", label: "Yellow", bg: "#e8b400", text: "#1f1a0e" },
  { value: "blue", label: "Blue", bg: "#2f6cc9", text: "#ffffff" },
  { value: "brown", label: "Brown", bg: "#a5693a", text: "#ffffff" },
  { value: "grey", label: "Grey / Ash", bg: "#6b7075", text: "#ffffff" },
  { value: "green", label: "Green", bg: "#279455", text: "#ffffff" },
  { value: "white", label: "White", bg: "#ffffff", text: "#000000", border: "#d9d4ca" },
  { value: "pink", label: "Pink", bg: "#d23c7c", text: "#ffffff" },
  { value: "red", label: "Red", bg: "#d32f2f", text: "#ffffff" },
] as const;

export type CardColorValue = (typeof CARD_COLORS)[number]["value"];

export const CARD_COLOR_VALUES = CARD_COLORS.map((c) => c.value) as [CardColorValue, ...CardColorValue[]];

export type CardTheme = { bg: string; text: string; border?: string };

/** Header theme for a certificate: the chosen colour, or the shop's primary colour. */
export function cardTheme(value: string | null | undefined, shopPrimary: string): CardTheme {
  const c = CARD_COLORS.find((x) => x.value === value);
  if (!c) return { bg: shopPrimary, text: "#ffffff" };
  return { bg: c.bg, text: c.text, border: "border" in c ? c.border : undefined };
}
