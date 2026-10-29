/**
 * Silnik dopasowania bukietu (ADR 0002): czysta funkcja, bez DOM i losowości.
 * Wagi i tagi bukietów to wiedza biznesowa autora: wartości startowe pochodzą z prototypu
 * (docs/variants/hybrid) i są do zatwierdzenia przez autora; zmiana wag = decyzja, nie szczegół kodu.
 */
export type Who = "partner" | "mama" | "przyjaciolka" | "praca";
export type Occasion = "urodziny" | "rocznica" | "randka" | "podziekowanie" | "bez";
export type Mood = "romantyczny" | "delikatny" | "naturalny" | "elegancki" | "radosny";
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

/** Odpowiedzi klienta; brak klucza = brak odpowiedzi (podgląd na żywo działa na częściowych). */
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

export const WEIGHTS = { who: 2, occasion: 3, mood: 2, budgetSame: 3, budgetAdjacent: 1 } as const;

const BUDGETS: Budget[] = ["low", "mid", "high"];
/** Górne granice przedziałów w zł: low <= 180, mid <= 250, high powyżej. */
export const BUDGET_LIMITS = { low: 180, mid: 250 } as const;
/** Cena „środkowa” przedziału, do rozstrzygania remisów. */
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

export function score(b: Bouquet, a: Answers): number {
  let s = 0;
  if (a.who && b.who.includes(a.who)) s += WEIGHTS.who;
  if (a.occasion && b.occasions.includes(a.occasion)) s += WEIGHTS.occasion;
  if (a.mood && b.moods.includes(a.mood)) s += WEIGHTS.mood;
  if (a.budget) {
    const d = Math.abs(BUDGETS.indexOf(a.budget) - BUDGETS.indexOf(budgetOf(b.price)));
    s += d === 0 ? WEIGHTS.budgetSame : d === 1 ? WEIGHTS.budgetAdjacent : 0;
  }
  return s;
}

/**
 * Ranking: punkty malejąco; remis: bliższa cena środkowi wybranego budżetu (jeśli podany);
 * dalszy remis: kolejność w pliku danych (kuratorska). Zawsze zwraca wszystkie bukiety.
 */
export function rank(bouquets: readonly Bouquet[], a: Answers): Ranked[] {
  return bouquets
    .map((bouquet, index) => ({ bouquet, index, score: score(bouquet, a), matched: matchedTags(bouquet, a) }))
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
