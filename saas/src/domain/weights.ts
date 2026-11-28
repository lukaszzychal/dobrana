// Studio weights as the florist sees them (four sliders, 0–5) and their mapping to the K1 matching engine.
// Budget: an exact budget match gets the full weight, an adjacent budget a third of it (K1 default 3 → 1).
import type { Weights } from "../../../src/lib/matcher";

export type StudioWeights = { who: number; occasion: number; mood: number; budget: number };
export const WEIGHT_MAX = 5;
const AXES = ["who", "occasion", "mood", "budget"] as const;

export const toEngine = (w: StudioWeights): Weights =>
  ({ who: w.who, occasion: w.occasion, mood: w.mood, budgetSame: w.budget, budgetAdjacent: Math.floor(w.budget / 3) });
export const fromEngine = (w: Weights): StudioWeights => ({ who: w.who, occasion: w.occasion, mood: w.mood, budget: w.budgetSame });

export function validateWeights(raw: unknown): StudioWeights | null {
  const o = (raw ?? {}) as Record<string, unknown>;
  const ok = AXES.every((k) => Number.isInteger(o[k]) && (o[k] as number) >= 0 && (o[k] as number) <= WEIGHT_MAX);
  if (!ok || AXES.every((k) => o[k] === 0)) return null;
  return { who: o.who as number, occasion: o.occasion as number, mood: o.mood as number, budget: o.budget as number };
}
