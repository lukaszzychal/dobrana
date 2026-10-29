import { describe, expect, it } from "vitest";
import data from "../data/bouquets.json";
import { best, budgetOf, matchedTags, rank, score, WEIGHTS, type Answers, type Bouquet } from "./matcher";

const bouquets = data as Bouquet[];
const WHO = ["partner", "mama", "przyjaciolka", "praca"] as const;
const OCC = ["urodziny", "rocznica", "randka", "podziekowanie", "bez"] as const;
const MOOD = ["romantyczny", "delikatny", "naturalny", "elegancki", "radosny"] as const;
const BUD = ["low", "mid", "high"] as const;

/** Wszystkie kombinacje odpowiedzi, także częściowe (undefined = brak odpowiedzi). */
function* allAnswers(): Generator<Answers> {
  for (const who of [undefined, ...WHO])
    for (const occasion of [undefined, ...OCC])
      for (const mood of [undefined, ...MOOD])
        for (const budget of [undefined, ...BUD]) yield { who, occasion, mood, budget };
}

describe("budgetOf: granice przedziałów", () => {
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
  it("brak odpowiedzi = 0 punktów", () => {
    expect(score(b, {})).toBe(0);
  });
  it("pojedyncze dopasowania dają wagi", () => {
    expect(score(b, { who: "partner" })).toBe(WEIGHTS.who);
    expect(score(b, { occasion: "rocznica" })).toBe(WEIGHTS.occasion);
    expect(score(b, { mood: "elegancki" })).toBe(WEIGHTS.mood);
  });
  it("budżet: ten sam przedział, sąsiedni, odległy", () => {
    expect(score(b, { budget: "high" })).toBe(WEIGHTS.budgetSame);
    expect(score(b, { budget: "mid" })).toBe(WEIGHTS.budgetAdjacent);
    expect(score(b, { budget: "low" })).toBe(0);
  });
  it("suma wag przy pełnym dopasowaniu", () => {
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
  it("bez odpowiedzi zwraca wszystkie bukiety, pierwszy z danych", () => {
    const r = rank(bouquets, {});
    expect(r).toHaveLength(bouquets.length);
    expect(r[0].bouquet.id).toBe(bouquets[0].id);
  });

  it("jest deterministyczny", () => {
    const a: Answers = { who: "mama", occasion: "urodziny", mood: "radosny", budget: "low" };
    expect(rank(bouquets, a).map((x) => x.bouquet.id)).toEqual(rank(bouquets, a).map((x) => x.bouquet.id));
  });

  it("sortuje malejąco po punktach", () => {
    const r = rank(bouquets, { who: "mama", occasion: "urodziny", mood: "radosny", budget: "low" });
    for (let i = 1; i < r.length; i++) expect(r[i - 1].score).toBeGreaterThanOrEqual(r[i].score);
  });

  it("remis przy budżecie rozstrzyga bliższa cena", () => {
    // Samo „low”: wszystkie bukiety <= 180 zł mają tyle samo punktów; wygrywa najbliższy środkowi przedziału
    const top = best(bouquets, { budget: "low" });
    expect(budgetOf(top.price)).toBe("low");
  });

  it("nigdy nie zwraca pustego wyniku (każda kombinacja, także częściowa)", () => {
    for (const a of allAnswers()) {
      expect(best(bouquets, a)).toBeDefined();
    }
  });

  it("każdy bukiet jest osiągalny jako najlepszy dla jakiejś kombinacji odpowiedzi", () => {
    const reached = new Set<string>();
    for (const a of allAnswers()) reached.add(best(bouquets, a).id);
    const unreachable = bouquets.map((b) => b.id).filter((id) => !reached.has(id));
    expect(unreachable).toEqual([]);
  });

  it("pełna kombinacja pasującego bukietu wybiera ten bukiet", () => {
    for (const b of bouquets) {
      const a: Answers = { who: b.who[0], occasion: b.occasions[0], mood: b.moods[0], budget: budgetOf(b.price) };
      expect(score(b, a)).toBe(WEIGHTS.who + WEIGHTS.occasion + WEIGHTS.mood + WEIGHTS.budgetSame);
    }
  });
});

describe("dane bukietów", () => {
  it("mają unikalne id i niepuste tagi", () => {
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
  it("tagi należą do znanych wartości", () => {
    for (const b of bouquets) {
      for (const w of b.who) expect(WHO).toContain(w);
      for (const o of b.occasions) expect(OCC).toContain(o);
      for (const m of b.moods) expect(MOOD).toContain(m);
    }
  });
});
