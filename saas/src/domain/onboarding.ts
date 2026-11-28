// Launch checklist of a new studio (layout C): the workshop (layout B) takes over once every step is done.
export const STEPS = ["bouquets", "weights", "widget", "plan"] as const;
export type Step = (typeof STEPS)[number];
export type Onboarding = Record<Step, boolean>;

export const isStep = (v: unknown): v is Step => typeof v === "string" && (STEPS as readonly string[]).includes(v);

export function parseOnboarding(json: string): Onboarding {
  let o: Record<string, unknown> = {};
  try { o = JSON.parse(json) as Record<string, unknown>; } catch { /* treat as empty */ }
  return Object.fromEntries(STEPS.map((s) => [s, o[s] === true])) as Onboarding;
}

export const launched = (o: Onboarding): boolean => STEPS.every((s) => o[s]);
