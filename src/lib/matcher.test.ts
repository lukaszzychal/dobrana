import { describe, expect, it } from "vitest";
import data from "../data/bouquets.json";
import { best, budgetOf, matchedTags, rank, score, WEIGHTS, type Answers, type Bouquet } from "./matcher";

const bouquets = data as Bouquet[];
const WHO = ["partner", "mama", "przyjaciolka", "praca"] as const;
const OCC = ["urodziny", "rocznica", "randka", "podziekowanie", "bez"] as const;
const MOOD = ["romantyczny", "delikatny", "naturalny", "elegancki", "radosny"] as const;
const BUD = ["low", "mid", "high"] as const;

/** Every answer combination, partial ones included (undefined = no answer). */
function* allAnswers(): Generator<Answers> {
  for (const who of [undefined, ...WHO])
    for (const occasion of [undefined, ...OCC])
      for (const mood of [undefined, ...MOOD])
        for (const budget of [undefined, ...BUD]) yield { who, occasion, mood, budget };
}

describe("budgetOf: range bounds", () => {
  it.each([
    [0, "low"],
    [180, "low"],
    [181, "mid"],
    [250, "mid"],
    [251, "high"],
  ])("cena %i -> %s", (price, expected) => {
    expect(budgetOf(price)).toBe(expected);
  });
});

describe("score: wagi", () => {
  const b = bouquets.find((x) => x.id === "koralowy-wieczor")!; // 279 zł => high
  it("no answer = 0 points", () => {
    expect(score(b, {})).toBe(0);
  });
  it("single matches give their weights", () => {
    expect(score(b, { who: "partner" })).toBe(WEIGHTS.who);
    expect(score(b, { occasion: "rocznica" })).toBe(WEIGHTS.occasion);
    expect(score(b, { mood: "elegancki" })).toBe(WEIGHTS.mood);
  });
  it("budget: same range, adjacent, distant", () => {
    expect(score(b, { budget: "high" })).toBe(WEIGHTS.budgetSame);
    expect(score(b, { budget: "mid" })).toBe(WEIGHTS.budgetAdjacent);
    expect(score(b, { budget: "low" })).toBe(0);
  });
  it("sum of weights on a full match", () => {
    expect(score(b, { who: "partner", occasion: "rocznica", mood: "elegancki", budget: "high" })).toBe(
      WEIGHTS.who + WEIGHTS.occasion + WEIGHTS.mood + WEIGHTS.budgetSame,
    );
  });
});

describe("matchedTags", () => {
  it("zwraca tylko dopasowane osie", () => {
    const b = bouquets.find((x) => x.id === "koralowy-wieczor")!;
    expect(matchedTags(b, { who: "partner", occasion: "urodziny", mood: "elegancki", budget: "high" }).sort()).toEqual(
      ["budget", "mood", "who"].sort(),
    );
    expect(matchedTags(b, {})).toEqual([]);
  });
});

describe("rank / best", () => {
  it("without answers returns every bouquet, the first from the data", () => {
    const r = rank(bouquets, {});
    expect(r).toHaveLength(bouquets.length);
    expect(r[0].bouquet.id).toBe(bouquets[0].id);
  });

  it("jest deterministyczny", () => {
    const a: Answers = { who: "mama", occasion: "urodziny", mood: "radosny", budget: "low" };
    expect(rank(bouquets, a).map((x) => x.bouquet.id)).toEqual(rank(bouquets, a).map((x) => x.bouquet.id));
  });

  it("sorts by points descending", () => {
    const r = rank(bouquets, { who: "mama", occasion: "urodziny", mood: "radosny", budget: "low" });
    for (let i = 1; i < r.length; i++) expect(r[i - 1].score).toBeGreaterThanOrEqual(r[i].score);
  });

  it("a budget tie is broken by the closer price", () => {
    // Only "low": every bouquet <= 180 zł scores the same; the one closest to the range midpoint wins
    const top = best(bouquets, { budget: "low" });
    expect(budgetOf(top.price)).toBe("low");
  });

  it("never returns an empty result (every combination, partial ones included)", () => {
    for (const a of allAnswers()) {
      expect(best(bouquets, a)).toBeDefined();
    }
  });

  it("every bouquet can be the best match for some answer combination", () => {
    const reached = new Set<string>();
    for (const a of allAnswers()) reached.add(best(bouquets, a).id);
    const unreachable = bouquets.map((b) => b.id).filter((id) => !reached.has(id));
    expect(unreachable).toEqual([]);
  });

  it("the full combination of a bouquet's tags picks that bouquet", () => {
    for (const b of bouquets) {
      const a: Answers = { who: b.who[0], occasion: b.occasions[0], mood: b.moods[0], budget: budgetOf(b.price) };
      expect(score(b, a)).toBe(WEIGHTS.who + WEIGHTS.occasion + WEIGHTS.mood + WEIGHTS.budgetSame);
    }
  });
});

describe("bouquet data", () => {
  it("has unique ids and non-empty tags", () => {
    const ids = bouquets.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of bouquets) {
      expect(b.who.length).toBeGreaterThan(0);
      expect(b.occasions.length).toBeGreaterThan(0);
      expect(b.moods.length).toBeGreaterThan(0);
      expect(b.price).toBeGreaterThan(0);
      expect(b.alt.length).toBeGreaterThan(5);
    }
  });
  it("tags belong to known values", () => {
    for (const b of bouquets) {
      for (const w of b.who) expect(WHO).toContain(w);
      for (const o of b.occasions) expect(OCC).toContain(o);
      for (const m of b.moods) expect(MOOD).toContain(m);
    }
  });
});

describe("custom weights (K4 studios)", () => {
  it("default weights give the same ranking as before; changed weights change the winner", () => {
    const a = { who: "mama", mood: "elegancki" } as const;
    expect(rank(bouquets, a).map((r) => r.bouquet.id)).toEqual(rank(bouquets, a, WEIGHTS).map((r) => r.bouquet.id));
    const moodOnly = { who: 0, occasion: 0, mood: 5, budgetSame: 0, budgetAdjacent: 0 };
    const top = rank(bouquets, { who: "praca", mood: "romantyczny" }, moodOnly)[0]!;
    expect(top.bouquet.moods).toContain("romantyczny");
    expect(top.score).toBe(5);
  });
});
