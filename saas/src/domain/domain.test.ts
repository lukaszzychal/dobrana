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

import { WEIGHTS } from "../../../src/lib/matcher";
import { launched, parseOnboarding } from "./onboarding";
import { fromEngine, toEngine, validateWeights } from "./weights";

describe("studio weights", () => {
  it("map to the engine and back; K1 defaults keep budgetAdjacent = 1", () => {
    const ui = fromEngine(WEIGHTS);
    expect(ui).toEqual({ who: 2, occasion: 3, mood: 2, budget: 3 });
    expect(toEngine(ui)).toEqual(WEIGHTS);
  });
  it("accept integers 0–5 and reject out-of-range, fractions and all-zero", () => {
    expect(validateWeights({ who: 0, occasion: 5, mood: 1, budget: 2 })).toEqual({ who: 0, occasion: 5, mood: 1, budget: 2 });
    expect(validateWeights({ who: 6, occasion: 1, mood: 1, budget: 1 })).toBeNull();
    expect(validateWeights({ who: 1.5, occasion: 1, mood: 1, budget: 1 })).toBeNull();
    expect(validateWeights({ who: 0, occasion: 0, mood: 0, budget: 0 })).toBeNull();
    expect(validateWeights(null)).toBeNull();
  });
});

describe("onboarding", () => {
  it("parses partial or broken JSON and is launched only when all four steps are done", () => {
    expect(parseOnboarding("{\"bouquets\":true}")).toEqual({ bouquets: true, weights: false, widget: false, plan: false });
    expect(parseOnboarding("not json").bouquets).toBe(false);
    expect(launched(parseOnboarding("{\"bouquets\":true,\"weights\":true,\"widget\":true,\"plan\":true}"))).toBe(true);
  });
});

import { parseEvent, sinceDay, summarize } from "./stats";
describe("stats", () => {
  it("parses only start and finish events with a bounded bouquet name", () => {
    expect(parseEvent('{"type":"start"}')).toEqual({ type: "start" });
    expect(parseEvent('{"type":"finish","bouquet":"Słoneczna"}')).toEqual({ type: "finish", bouquet: "Słoneczna" });
    expect(parseEvent('{"type":"finish"}')).toBeNull();
    expect(parseEvent(`{"type":"finish","bouquet":"${"x".repeat(61)}"}`)).toBeNull();
    expect(parseEvent('{"type":"click"}')).toBeNull();
    expect(parseEvent("nope")).toBeNull();
  });
  it("summary: completion rate rounded and capped, top 5, window of 14 days", () => {
    expect(summarize({ starts: 0, finishes: 0 }, []).completion).toBe(0);
    expect(summarize({ starts: 3, finishes: 2 }, []).completion).toBe(67);
    expect(summarize({ starts: 1, finishes: 2 }, []).completion).toBe(100);
    expect(summarize({ starts: 9, finishes: 9 }, Array.from({ length: 7 }, (_, i) => ({ bouquet: `b${i}`, wins: 7 - i }))).top).toHaveLength(5);
    expect(sinceDay(new Date("2026-11-28T10:00:00Z"))).toBe("2026-11-15");
  });
});
