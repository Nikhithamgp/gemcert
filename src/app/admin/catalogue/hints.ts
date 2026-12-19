/** Layout-specific help text for the item form. */
export function detailHintFor(layout: "GRID" | "NAVARATNA"): string | undefined {
  return layout === "NAVARATNA" ? "(any label and value, e.g. Weight, Origin, Treatment)" : undefined;
}

export function photoHintFor(layout: "GRID" | "NAVARATNA"): string {
  return layout === "NAVARATNA"
    ? "The main photo shows on the card on the stone's page, and as the stone's small round picture if it is the first item. Customers can switch to the others."
    : "The main photo shows on the card; customers can switch to the others.";
}
