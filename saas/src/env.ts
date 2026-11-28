// Shared HTTP-layer types. Ports (clock, ids) are injected so routes are testable without network or Cloudflare.
import type { Context, Hono } from "hono";
import type { Billing, BillingEnv } from "./billing";

export type Env = BillingEnv & {
  DB: D1Database;
  /** Workers Rate Limiting bindings; missing binding = no limit (tests, wrangler dev without config). */
  STUDIO_CREATE_LIMIT?: RateLimit;
  WRITE_LIMIT?: RateLimit;
  EVENT_LIMIT?: RateLimit;
};
export type Deps = { now: () => Date; id: () => string; key: () => string; publicId: () => string; billing: (env: Env) => Billing };
export type Vars = { studioId: string; plan: "free" | "pro" };
export type App = Hono<{ Bindings: Env; Variables: Vars }>;
export type Ctx = Context<{ Bindings: Env; Variables: Vars }>;

export const NOT_FOUND = { error: "Nie ma takiego zasobu." } as const;
export const TOO_MANY = { error: "Za dużo prób. Spróbuj za minutę." } as const;

export async function overLimit(limiter: RateLimit | undefined, c: Ctx): Promise<boolean> {
  if (!limiter) return false;
  const { success } = await limiter.limit({ key: c.req.header("cf-connecting-ip") ?? "unknown" });
  return !success;
}
