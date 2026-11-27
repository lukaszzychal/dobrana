// Poddomena „Płatności” (adapter Stripe): webhook z weryfikacją podpisu na surowej treści, każde zdarzenie najwyżej raz.
import { orders } from "../db/orders";
import type { App, Deps } from "../env";
import { APP_ID } from "../payments";

type Session = { client_reference_id?: string | null; metadata?: Record<string, string> | null; payment_status?: string };

export function registerStripe(app: App, deps: Deps) {
  app.post("/stripe/webhook", async (c) => {
    const signature = c.req.header("stripe-signature");
    if (!signature) return c.json({ error: "Brak podpisu." }, 400);
    const payload = await c.req.text();
    let event;
    try {
      event = await deps.payments(c.env).verifyEvent(payload, signature);
    } catch {
      return c.json({ error: "Nieprawidłowy podpis." }, 400);
    }
    const db = c.env.DB;
    if (await orders.seenEvent(db, event.id)) return c.json({ received: true, duplicate: true });

    const s = event.type.startsWith("checkout.session.") ? (event.data.object as Session) : null;
    // Ten sam sandbox Stripe obsługuje kilka demo: zdarzenia innych aplikacji tylko odnotowujemy.
    const ours = s && (!s.metadata?.app || s.metadata.app === APP_ID);
    const orderId = ours ? (s.client_reference_id ?? s.metadata?.order_id) : undefined;
    if (s && orderId) {
      const paid = (event.type === "checkout.session.completed" && (s.payment_status === "paid" || s.payment_status === "no_payment_required"))
        || event.type === "checkout.session.async_payment_succeeded";
      if (paid) {
        const at = deps.now().toISOString();
        if (await orders.markPaid(db, orderId, at)) {
          const o = await orders.tokenAndNumber(db, orderId);
          if (o) await deps.notify(c.env, { type: "paid", token: o.token, number: o.number, at }).catch(() => undefined);
        }
      } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
        await orders.cancelPending(db, orderId);
      }
      // checkout.session.completed z payment_status „unpaid” (płatność z opóźnieniem): czekamy na async_payment_*.
    }
    await orders.recordEvent(db, event.id, event.type, deps.now().toISOString());
    return c.json({ received: true });
  });
}
