import type { Answers, Axis } from "./matcher";

export interface Option {
  value: string;
  label: string;
}
export interface Step {
  key: Axis;
  question: string;
  options: readonly Option[];
}

/** Builder steps (ADR 0002). Texts are drafts awaiting the author's approval. */
export const STEPS: readonly Step[] = [
  {
    key: "who",
    question: "Dla kogo są kwiaty?",
    options: [
      { value: "partner", label: "Dla partnerki lub partnera" },
      { value: "mama", label: "Dla mamy lub babci" },
      { value: "przyjaciolka", label: "Dla bliskiej przyjaciółki" },
      { value: "praca", label: "Dla kogoś z pracy lub w ramach podziękowania" },
    ],
  },
  {
    key: "occasion",
    question: "Jaka to okazja?",
    options: [
      { value: "urodziny", label: "Urodziny" },
      { value: "rocznica", label: "Rocznica" },
      { value: "randka", label: "Randka" },
      { value: "podziekowanie", label: "Podziękowanie" },
      { value: "bez", label: "Bez okazji" },
    ],
  },
  {
    key: "mood",
    question: "Jaki nastrój ma mieć bukiet?",
    options: [
      { value: "romantyczny", label: "Romantyczny" },
      { value: "delikatny", label: "Delikatny" },
      { value: "naturalny", label: "Naturalny, polny" },
      { value: "elegancki", label: "Elegancki" },
      { value: "radosny", label: "Radosny" },
    ],
  },
  {
    key: "budget",
    question: "Ile chcesz wydać?",
    options: [
      { value: "low", label: "Do 180 zł" },
      { value: "mid", label: "180–250 zł" },
      { value: "high", label: "Powyżej 250 zł" },
    ],
  },
];

export function remaining(a: Answers): Step[] {
  return STEPS.filter((s) => a[s.key] === undefined);
}

/** Current question number; an occasion picked from the list ("prefilled") does not count as a step. */
export function position(a: Answers, prefilledOccasion: boolean): { n: number; total: number } {
  const pre = prefilledOccasion && a.occasion !== undefined ? 1 : 0;
  const total = STEPS.length - pre;
  const answered = STEPS.length - remaining(a).length - pre;
  return { n: answered + 1, total };
}
