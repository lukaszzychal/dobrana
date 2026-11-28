import { describe, expect, it } from "vitest";
import { position, remaining, STEPS } from "./quiz";

describe("builder steps", () => {
  it("has 4 steps in order: for whom, occasion, mood, budget", () => {
    expect(STEPS.map((s) => s.key)).toEqual(["who", "occasion", "mood", "budget"]);
  });
  it("every step has at least 3 options and unique values", () => {
    for (const s of STEPS) {
      expect(s.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(s.options.map((o) => o.value)).size).toBe(s.options.length);
    }
  });
  it("remaining skips already answered questions", () => {
    expect(remaining({}).map((s) => s.key)).toEqual(["who", "occasion", "mood", "budget"]);
    expect(remaining({ occasion: "urodziny" }).map((s) => s.key)).toEqual(["who", "mood", "budget"]);
    expect(remaining({ who: "mama", occasion: "bez", mood: "radosny", budget: "low" })).toEqual([]);
  });
  it("position counts the question number; an occasion picked from the list shortens the builder to 3 questions", () => {
    expect(position({}, false)).toEqual({ n: 1, total: 4 });
    expect(position({ who: "mama" }, false)).toEqual({ n: 2, total: 4 });
    expect(position({ occasion: "urodziny" }, true)).toEqual({ n: 1, total: 3 });
    expect(position({ occasion: "urodziny", who: "mama" }, true)).toEqual({ n: 2, total: 3 });
  });
});
