import { describe, expect, it } from "vitest";
import {
  OBJECT_KEY_PATTERN,
} from "@/lib/storage/keys";
import { can } from "@/lib/auth/permissions";
import {
  detailValue,
  itemSchema,
  newCategorySchema,
  photoUrl,
  readDetails,
  slugify,
} from "@/lib/catalogue/shared";

describe("catalogue slugs", () => {
  it("turns names into web addresses", () => {
    expect(slugify("Gold Jewellery")).toBe("gold-jewellery");
    expect(slugify("  CZ Stones! ")).toBe("cz-stones");
    expect(slugify("Rings & Pendants")).toBe("rings-and-pendants");
    expect(slugify("Cat's Eye")).toBe("cats-eye");
    expect(slugify("Cat’s Eye")).toBe("cats-eye");
  });

  it("rejects reserved and malformed addresses", () => {
    const base = { name: "X", blurb: "Y", intro: "", visible: false };
    expect(newCategorySchema.safeParse({ ...base, slug: "gold-jewellery" }).success).toBe(true);
    for (const slug of ["admin", "api", "login", "v", "print", "Gold", "gold jewellery", "-gold", "gold--x", ""]) {
      expect(newCategorySchema.safeParse({ ...base, slug }).success, slug).toBe(false);
    }
  });
});

describe("catalogue items", () => {
  const base = { name: "Ring", groupId: "", size: "", shape: "", form: "", price: "", description: "", details: [], visible: true };

  it("stores empty optional fields as null and drops blank detail rows", () => {
    const r = itemSchema.parse({
      ...base,
      details: [
        { label: "Purity", value: "22K" },
        { label: "", value: "" },
        { label: "Origin", value: "" },
      ],
    });
    expect(r.groupId).toBeNull();
    expect(r.price).toBeNull();
    expect(r.details).toEqual([{ label: "Purity", value: "22K" }]);
  });

  it("requires a name and a real group id", () => {
    expect(itemSchema.safeParse({ ...base, name: "  " }).success).toBe(false);
    expect(itemSchema.safeParse({ ...base, groupId: "not-a-uuid" }).success).toBe(false);
  });

  it("reads stored details defensively and finds them by label", () => {
    const details = readDetails([{ label: "Planet", value: "Sun" }, { bad: true }, "x", { label: "Local name", value: "Manikya" }]);
    expect(details).toHaveLength(2);
    expect(detailValue(details, "planet")).toBe("Sun");
    expect(detailValue(details, "Graha", "Local Name")).toBe("Manikya");
    expect(readDetails(null)).toEqual([]);
  });
});

describe("catalogue photos and access", () => {
  it("serves only generated catalogue keys", () => {
    expect(OBJECT_KEY_PATTERN.test("catalogue/0669fa85-2b9a-4316-81dd-ea0951d84625.jpg")).toBe(true);
    expect(OBJECT_KEY_PATTERN.test("catalogue/../secrets.jpg")).toBe(false);
    expect(photoUrl("catalogue/0669fa85-2b9a-4316-81dd-ea0951d84625.jpg")).toBe(
      "/api/public/catalogue/0669fa85-2b9a-4316-81dd-ea0951d84625.jpg",
    );
  });

  it("lets only admins manage the catalogue", () => {
    expect(can("ADMIN", "catalogue:manage")).toBe(true);
    expect(can("OPERATOR", "catalogue:manage")).toBe(false);
  });
});
