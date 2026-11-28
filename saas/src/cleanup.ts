// Daily cleanup of expired demo studios: cancel their Stripe test subscriptions first, then delete the data.
// A Stripe failure is logged and does not block deleting the studio data.
import { studios } from "./db/studios";
import type { Deps, Env } from "./env";

export async function cleanupExpired(env: Env, deps: Deps): Promise<{ removed: number; cancelled: number; cancelFailed: number }> {
  const now = deps.now().toISOString();
  const subs = await studios.expiredWithSubscription(env.DB, now);
  let cancelled = 0, cancelFailed = 0;
  if (subs.length) {
    const billing = deps.billing(env);
    for (const id of subs) {
      try { await billing.cancelSubscription(id); cancelled += 1; } catch (e) { cancelFailed += 1; console.error(e); }
    }
  }
  return { removed: await studios.deleteExpired(env.DB, now), cancelled, cancelFailed };
}
