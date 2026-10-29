import { describe, expect, it } from "vitest";
import { position, remaining, STEPS } from "./quiz";

describe("kroki kreatora", () => {
  it("ma 4 kroki w kolejności: dla kogo, okazja, nastrój, budżet", () => {
    expect(STEPS.map((s) => s.key)).toEqual(["who", "occasion", "mood", "budget"]);
  });
  it("każdy krok ma co najmniej 3 opcje i unikalne wartości", () => {
    for (const s of STEPS) {
      expect(s.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(s.options.map((o) => o.value)).size).toBe(s.options.length);
    }
  });
  it("remaining pomija pytania, na które już odpowiedziano", () => {
    expect(remaining({}).map((s) => s.key)).toEqual(["who", "occasion", "mood", "budget"]);
    expect(remaining({ occasion: "urodziny" }).map((s) => s.key)).toEqual(["who", "mood", "budget"]);
    expect(remaining({ who: "mama", occasion: "bez", mood: "radosny", budget: "low" })).toEqual([]);
  });
  it("position liczy numer pytania; okazja wybrana z listy skraca kreator do 3 pytań", () => {
    expect(position({}, false)).toEqual({ n: 1, total: 4 });
    expect(position({ who: "mama" }, false)).toEqual({ n: 2, total: 4 });
    expect(position({ occasion: "urodziny" }, true)).toEqual({ n: 1, total: 3 });
    expect(position({ occasion: "urodziny", who: "mama" }, true)).toEqual({ n: 2, total: 3 });
  });
});
