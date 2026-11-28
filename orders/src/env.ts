// Shared types and helpers of the HTTP layer (Hono on Workers). Ports (clock, payments, notifications) are injected via Deps,
// so routes can be tested without network access or Cloudflare.
import type { Context, Hono } from "hono";
import type { Board, LiveMsg } from "./live";
import type { Payments, StripeEnv } from "./payments";

export type Env = {
  DB: D1Database;
  BOARD?: DurableObjectNamespace<Board>;
  /** Request limits (Workers Rate Limiting binding); no binding = no limit (tests, wrangler dev). */
  ORDER_LIMIT?: RateLimit;
  STATUS_LIMIT?: RateLimit;
} & StripeEnv;

export type Deps = {
  now: () => Date;
  id: () => string;
  token: () => string;
  payments: (env: Env) => Payments;
  /** Broadcasts a live change; a failure must not break the request that caused it. */
  notify: (env: Env, msg: LiveMsg) => Promise<void>;
};

export type App = Hono<{ Bindings: Env }>;
export type Ctx = Context<{ Bindings: Env }>;

export const NOT_FOUND = { error: "Nie znaleziono zamówienia." } as const;

/** Per-IP limit (e.g. placing an order holds a delivery slot for 30 minutes, so we protect the slot pool). */
export async function overLimit(limiter: RateLimit | undefined, c: Ctx): Promise<boolean> {
  if (!limiter) return false;
  const key = c.req.header("cf-connecting-ip") ?? "nieznany";
  const { success } = await limiter.limit({ key });
  return !success;
}
export const TOO_MANY = { error: "Za dużo prób w krótkim czasie. Spróbuj za minutę." } as const;
