// Płatności K2: Stripe Checkout (strona hostowana przez Stripe) w trybie testowym. Plan: docs/STRIPE-PLAN.md, ADR 0002.
import Stripe from "stripe";

export type StripeEnv = { STRIPE_SECRET_KEY: string; STRIPE_WEBHOOK_SECRET: string; PUBLIC_URL: string };

export type CheckoutInput = {
  orderId: string;
  number: string;
  token: string;
  email: string;
  lines: { name: string; priceGr: number; qty: number }[];
  delivery: { label: string; priceGr: number };
  expiresAt: number; // sekundy Unix; Stripe wymaga od 30 min do 24 h od teraz
};

export interface Payments {
  createCheckout(input: CheckoutInput): Promise<{ id: string; url: string }>;
  verifyEvent(payload: string, signature: string): Promise<Stripe.Event>;
}

export function stripePayments(env: StripeEnv): Payments {
  // Wersja dla Workerów: zapytania przez fetch, podpisy przez Web Crypto.
  const stripe = new Stripe(env.STRIPE_SECRET_KEY, { httpClient: Stripe.createFetchHttpClient() });
  const crypto = Stripe.createSubtleCryptoProvider();
  return {
    async createCheckout(i) {
      const back = `${env.PUBLIC_URL}/zamowienie/?t=${i.token}`;
      const s = await stripe.checkout.sessions.create(
        {
          mode: "payment",
          locale: "pl",
          customer_email: i.email,
          client_reference_id: i.orderId,
          metadata: { order_id: i.orderId, number: i.number },
          payment_intent_data: { metadata: { order_id: i.orderId, number: i.number } },
          expires_at: i.expiresAt,
          // Wygląd strony płatności tylko dla tej aplikacji (ustawienia konta Stripe bez zmian).
          branding_settings: { display_name: "Dobrana (demo)", background_color: "#f4efe6", button_color: "#a82f1c", border_style: "rectangular", font_family: "lora" },
          // Bez payment_method_types: Stripe sam dobiera metody (karta, BLIK, Przelewy24, Link) z ustawień konta.
          line_items: [
            ...i.lines.map((l) => ({ quantity: l.qty, price_data: { currency: "pln", unit_amount: l.priceGr, product_data: { name: l.name } } })),
            { quantity: 1, price_data: { currency: "pln", unit_amount: i.delivery.priceGr, product_data: { name: i.delivery.label } } },
          ],
          success_url: `${back}&platnosc=ok`,
          cancel_url: `${back}&platnosc=anulowana`,
        },
        { idempotencyKey: `checkout-${i.orderId}` },
      );
      if (!s.url) throw new Error("Stripe nie zwrócił adresu płatności");
      return { id: s.id, url: s.url };
    },
    verifyEvent(payload, signature) {
      return stripe.webhooks.constructEventAsync(payload, signature, env.STRIPE_WEBHOOK_SECRET, undefined, crypto);
    },
  };
}
