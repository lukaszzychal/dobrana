// K4 subscriptions: Stripe Billing in test mode (ADR saas 0001). Checkout in subscription mode with a 14-day trial,
// Customer Portal for changes and cancellation, webhooks as the only source of the plan.
import Stripe from "stripe";
import { TEST_CARD_HINT } from "./domain/plans";

export type BillingEnv = { STRIPE_SECRET_KEY?: string; STRIPE_WEBHOOK_SECRET?: string; PUBLIC_URL?: string; STRIPE_PRO_LOOKUP?: string };

/** App name in Stripe metadata: this sandbox also serves other demos (K2 orders, Lumi). */
export const APP_ID = "dobrana-studio";
export const TRIAL_DAYS = 14;
export const PRO_LOOKUP_KEY = "dobrana_studio_pro_monthly";

export type CheckoutInput = { studioId: string; publicId: string; customerId: string | null };
export interface Billing {
  createCheckout(i: CheckoutInput): Promise<{ url: string }>;
  createPortal(customerId: string): Promise<{ url: string }>;
  cancelSubscription(subscriptionId: string): Promise<void>;
  verifyEvent(payload: string, signature: string): Promise<Stripe.Event>;
}

/** Checkout session parameters (pure function, tested without network). */
export function checkoutParams(i: CheckoutInput, priceId: string, publicUrl: string): Stripe.Checkout.SessionCreateParams {
  const meta = { app: APP_ID, studio_id: i.studioId };
  return {
    mode: "subscription",
    locale: "pl",
    client_reference_id: i.studioId,
    metadata: meta,
    line_items: [{ price: priceId, quantity: 1 }],
    subscription_data: { trial_period_days: TRIAL_DAYS, metadata: meta, description: "Dobrana Studio Pro (demo)" },
    custom_text: { submit: { message: TEST_CARD_HINT } },
    ...(i.customerId ? { customer: i.customerId } : {}),
    success_url: `${publicUrl}/studio/?plan=ok`,
    cancel_url: `${publicUrl}/studio/?plan=anulowany`,
  };
}

/** Plan derived from the Stripe subscription status: only trialing and active subscriptions unlock Pro. */
export const planFromStatus = (status: string | null | undefined): "free" | "pro" =>
  status === "active" || status === "trialing" ? "pro" : "free";

export function stripeBilling(env: BillingEnv): Billing {
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_SECRET_KEY.startsWith("sk_test_")) throw new Error("Stripe test key missing (only test mode is allowed)");
  const stripe = new Stripe(env.STRIPE_SECRET_KEY, { httpClient: Stripe.createFetchHttpClient() });
  const crypto = Stripe.createSubtleCryptoProvider();
  const publicUrl = env.PUBLIC_URL ?? "http://127.0.0.1:8789";
  let priceId: string | null = null;
  const price = async () => {
    if (priceId) return priceId;
    const list = await stripe.prices.list({ lookup_keys: [env.STRIPE_PRO_LOOKUP ?? PRO_LOOKUP_KEY], active: true, limit: 1 });
    const p = list.data[0];
    if (!p) throw new Error("Pro price not found in Stripe (lookup key)");
    priceId = p.id;
    return priceId;
  };
  return {
    async createCheckout(i) {
      const s = await stripe.checkout.sessions.create(checkoutParams(i, await price(), publicUrl));
      if (!s.url) throw new Error("Stripe did not return a checkout URL");
      return { url: s.url };
    },
    async createPortal(customerId) {
      const s = await stripe.billingPortal.sessions.create({ customer: customerId, return_url: `${publicUrl}/studio/`, locale: "pl" });
      return { url: s.url };
    },
    async cancelSubscription(subscriptionId) {
      await stripe.subscriptions.cancel(subscriptionId);
    },
    verifyEvent(payload, signature) {
      return stripe.webhooks.constructEventAsync(payload, signature, env.STRIPE_WEBHOOK_SECRET ?? "", undefined, crypto);
    },
  };
}
