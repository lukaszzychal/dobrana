/**
 * Bouquet matching engine (ADR 0002): a pure function, no DOM and no randomness.
 * Weights and bouquet tags are the author's business knowledge: starting values come from the prototype
 * (docs/variants/hybrid) and await the author's approval; changing weights is a decision, not a code detail.
 */
/** Allowed tag values: single source for the K1 builder and the K4 studio (runtime validation). */
export const WHO = ["partner", "mama", "przyjaciolka", "praca"] as const;
export const OCCASIONS = ["urodziny", "rocznica", "randka", "podziekowanie", "bez"] as const;
export const MOODS = ["romantyczny", "delikatny", "naturalny", "elegancki", "radosny"] as const;
export type Who = (typeof WHO)[number];
export type Occasion = (typeof OCCASIONS)[number];
export type Mood = (typeof MOODS)[number];
export type Budget = "low" | "mid" | "high";
export type Axis = "who" | "occasion" | "mood" | "budget";

export interface Bouquet {
  id: string;
  name: string;
  price: number;
  image: string;
  alt: string;
  description: string;
  who: Who[];
  occasions: Occasion[];
  moods: Mood[];
}

/** Customer answers; a missing key = no answer (the live preview works on partial answers). */
export interface Answers {
  who?: Who;
  occasion?: Occasion;
  mood?: Mood;
  budget?: Budget;
}

export interface Ranked {
  bouquet: Bouquet;
  score: number;
  matched: Axis[];
}

export type Weights = { who: number; occasion: number; mood: number; budgetSame: number; budgetAdjacent: number };
/** Default weights (author-approved for K1); K4 studios can override them per studio. */
export const WEIGHTS: Readonly<Weights> = { who: 2, occasion: 3, mood: 2, budgetSame: 3, budgetAdjacent: 1 };

const BUDGETS: Budget[] = ["low", "mid", "high"];
/** Upper range bounds in zł: low <= 180, mid <= 250, high above. */
export const BUDGET_LIMITS = { low: 180, mid: 250 } as const;
/** Range midpoint price, used to break ties. */
const BUDGET_TARGET: Record<Budget, number> = { low: 150, mid: 215, high: 300 };

export function budgetOf(price: number): Budget {
  if (price <= BUDGET_LIMITS.low) return "low";
  if (price <= BUDGET_LIMITS.mid) return "mid";
  return "high";
}

export function matchedTags(b: Bouquet, a: Answers): Axis[] {
  const out: Axis[] = [];
  if (a.who && b.who.includes(a.who)) out.push("who");
  if (a.occasion && b.occasions.includes(a.occasion)) out.push("occasion");
  if (a.mood && b.moods.includes(a.mood)) out.push("mood");
  if (a.budget && budgetOf(b.price) === a.budget) out.push("budget");
  return out;
}

export function score(b: Bouquet, a: Answers, w: Readonly<Weights> = WEIGHTS): number {
  let s = 0;
  if (a.who && b.who.includes(a.who)) s += w.who;
  if (a.occasion && b.occasions.includes(a.occasion)) s += w.occasion;
  if (a.mood && b.moods.includes(a.mood)) s += w.mood;
  if (a.budget) {
    const d = Math.abs(BUDGETS.indexOf(a.budget) - BUDGETS.indexOf(budgetOf(b.price)));
    s += d === 0 ? w.budgetSame : d === 1 ? w.budgetAdjacent : 0;
  }
  return s;
}

/**
 * Ranking: points descending; tie: price closer to the chosen budget midpoint (if given);
 * further tie: order in the data file (curated). Always returns every bouquet.
 */
export function rank(bouquets: readonly Bouquet[], a: Answers, w: Readonly<Weights> = WEIGHTS): Ranked[] {
  return bouquets
    .map((bouquet, index) => ({ bouquet, index, score: score(bouquet, a, w), matched: matchedTags(bouquet, a) }))
    .sort((x, y) => {
      if (y.score !== x.score) return y.score - x.score;
      if (a.budget) {
        const dx = Math.abs(x.bouquet.price - BUDGET_TARGET[a.budget]);
        const dy = Math.abs(y.bouquet.price - BUDGET_TARGET[a.budget]);
        if (dx !== dy) return dx - dy;
      }
      return x.index - y.index;
    })
    .map(({ bouquet, score, matched }) => ({ bouquet, score, matched }));
}

export function best(bouquets: readonly Bouquet[], a: Answers): Bouquet {
  const first = rank(bouquets, a)[0];
  if (!first) throw new Error("Brak bukietów w danych");
  return first.bouquet;
}
