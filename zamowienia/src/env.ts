// Wspólne typy i narzędzia warstwy HTTP (Hono na Workers). Porty (zegar, płatności, powiadomienia) wstrzykiwane w Deps,
// więc trasy da się testować bez sieci i bez Cloudflare.
import type { Context, Hono } from "hono";
import type { Board, LiveMsg } from "./live";
import type { Payments, StripeEnv } from "./payments";

export type Env = {
  DB: D1Database;
  BOARD?: DurableObjectNamespace<Board>;
  /** Limity zapytań (wiązanie Workers Rate Limiting); brak wiązania = bez limitu (testy, wrangler dev). */
  ORDER_LIMIT?: RateLimit;
  STATUS_LIMIT?: RateLimit;
} & StripeEnv;

export type Deps = {
  now: () => Date;
  id: () => string;
  token: () => string;
  payments: (env: Env) => Payments;
  /** Rozesłanie zmiany na żywo; błąd nie może zepsuć żądania, które ją spowodowało. */
  notify: (env: Env, msg: LiveMsg) => Promise<void>;
};

export type App = Hono<{ Bindings: Env }>;
export type Ctx = Context<{ Bindings: Env }>;

export const NOT_FOUND = { error: "Nie znaleziono zamówienia." } as const;

/** Limit na adres IP (np. zakładanie zamówień blokuje miejsce w oknie na 30 minut, więc chronimy pulę miejsc). */
export async function overLimit(limiter: RateLimit | undefined, c: Ctx): Promise<boolean> {
  if (!limiter) return false;
  const key = c.req.header("cf-connecting-ip") ?? "nieznany";
  const { success } = await limiter.limit({ key });
  return !success;
}
export const TOO_MANY = { error: "Za dużo prób w krótkim czasie. Spróbuj za minutę." } as const;
