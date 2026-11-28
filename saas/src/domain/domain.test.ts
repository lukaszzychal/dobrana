import { describe, expect, it } from "vitest";
import { hashKey, KEY_RE, newKey, newPublicId } from "./access";
import { GALLERY, validateBouquet } from "./bouquet";
import { canAddBouquet, DEMO_DAYS, expiresAt, PLAN_LIMITS } from "./plans";

const valid = { name: "Słoneczna", price: 149, description: "", image: GALLERY[0], who: ["mama"], occasions: ["urodziny"], moods: ["radosny"] };

describe("access key", () => {
  it("is 128-bit hex, random, and hashed deterministically without exposing the key", async () => {
    const a = newKey(), b = newKey();
    expect(a).toMatch(KEY_RE);
    expect(a).not.toBe(b);
    expect(newPublicId()).toMatch(/^[0-9a-f]{12}$/);
    const h = await hashKey(a);
    expect(h).toHaveLength(64);
    expect(h).toBe(await hashKey(a));
    expect(h).not.toContain(a);
  });
});

describe("plans", () => {
  it("free allows up to 8 bouquets, pro many more", () => {
    expect(canAddBouquet("free", PLAN_LIMITS.free.bouquets - 1)).toBe(true);
    expect(canAddBouquet("free", PLAN_LIMITS.free.bouquets)).toBe(false);
    expect(canAddBouquet("pro", 8)).toBe(true);
  });
  it("demo studios expire after DEMO_DAYS", () => {
    expect(expiresAt(new Date("2026-11-28T10:00:00Z"))).toBe(new Date(Date.UTC(2026, 10, 28 + DEMO_DAYS, 10)).toISOString());
  });
});

describe("bouquet validation", () => {
  it("accepts a valid bouquet and trims text", () => {
    const r = validateBouquet({ ...valid, name: "  Słoneczna  " });
    expect(r).toEqual({ ok: true, value: { ...valid, name: "Słoneczna" } });
  });
  it("rejects bad name, price, image outside the gallery and unknown or empty tags", () => {
    const r = validateBouquet({ name: "x", price: 12.5, description: "", image: "https://evil.example/x.jpg", who: [], occasions: ["wesele"], moods: ["radosny", "radosny"] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["image", "moods", "name", "occasions", "price", "who"]);
  });
  it("rejects missing body", () => {
    expect(validateBouquet(null).ok).toBe(false);
  });
});
