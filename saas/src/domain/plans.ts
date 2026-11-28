// Plan limits are enforced on the server (ADR saas 0001). Prices and limits are the author's decision (brief, gate 1).
export type Plan = "free" | "pro";

export const PLAN_LIMITS: Record<Plan, { bouquets: number; branding: boolean; stats: boolean }> = {
  free: { bouquets: 8, branding: true, stats: false },
  pro: { bouquets: 200, branding: false, stats: true },
};

/** Demo studios are deleted after this many days. */
export const DEMO_DAYS = 7;

export const canAddBouquet = (plan: Plan, current: number): boolean => current < PLAN_LIMITS[plan].bouquets;

export const expiresAt = (now: Date): string => new Date(now.getTime() + DEMO_DAYS * 86_400_000).toISOString();

/** Test card hint, shown in the panel and on the Stripe Checkout page (single source). */
export const TEST_CARD_HINT = "Tryb testowy: karta 4242 4242 4242 4242, dowolna przyszła data (np. 12/34), CVC 123. Nie wpisuj prawdziwej karty. Przez 14 dni nic nie jest naliczane.";
