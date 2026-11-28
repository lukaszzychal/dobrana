// "Billing" subdomain (K4): Stripe Checkout for Pro (14-day trial), Customer Portal, and the webhook that is the
// only source of the plan. Events of other apps sharing the sandbox are recorded and ignored.
import type Stripe from "stripe";
import { APP_ID, planFromStatus } from "../billing";
import { studios, webhookEvents } from "../db/studios";
import { overLimit, TOO_MANY, type App, type Deps } from "../env";

export function registerBilling(app: App, deps: Deps) {
  app.post("/studio/billing/checkout", async (c) => {
    if (await overLimit(c.env.WRITE_LIMIT, c)) return c.json(TOO_MANY, 429);
    const s = await studios.byId(c.env.DB, c.get("studioId"));
    if (!s) return c.json({ error: "Nie ma takiej pracowni." }, 404);
    if (s.plan === "pro") return c.json({ error: "Pracownia ma już plan Pro.", code: "already_pro" }, 409);
    try {
      const { url } = await deps.billing(c.env).createCheckout({ studioId: s.id, publicId: s.public_id, customerId: s.stripe_customer_id });
      return c.json({ url });
    } catch (e) {
      console.error(e);
      return c.json({ error: "Płatności testowe są chwilowo niedostępne." }, 502);
    }
  });

  app.post("/studio/billing/portal", async (c) => {
    const s = await studios.byId(c.env.DB, c.get("studioId"));
    if (!s?.stripe_customer_id) return c.json({ error: "Pracownia nie ma jeszcze subskrypcji." }, 409);
    try {
      return c.json(await deps.billing(c.env).createPortal(s.stripe_customer_id));
    } catch (e) {
      console.error(e);
      return c.json({ error: "Portal płatności jest chwilowo niedostępny." }, 502);
    }
  });

  app.post("/stripe/webhook", async (c) => {
    const signature = c.req.header("stripe-signature");
    if (!signature) return c.json({ error: "Brak podpisu." }, 400);
    let event: Stripe.Event;
    try {
      event = await deps.billing(c.env).verifyEvent(await c.req.text(), signature);
    } catch {
      return c.json({ error: "Nieprawidłowy podpis." }, 400);
    }
    const db = c.env.DB;
    if (await webhookEvents.seen(db, event.id)) return c.json({ received: true, duplicate: true });
    if (event.type.startsWith("customer.subscription.")) {
      const sub = event.data.object as Stripe.Subscription;
      const studioId = sub.metadata?.app === APP_ID ? sub.metadata.studio_id : undefined;
      if (studioId) {
        const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
        const status = event.type === "customer.subscription.deleted" ? "canceled" : sub.status;
        await studios.applySubscription(db, studioId, {
          customerId, subscriptionId: sub.id, status, plan: planFromStatus(status),
          trialEndsAt: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
        });
      }
    }
    await webhookEvents.record(db, event.id, event.type, deps.now().toISOString());
    return c.json({ received: true });
  });
}
