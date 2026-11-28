import { describe, expect, it } from "vitest";
import { APP_ID, checkoutParams } from "./payments";

const input = {
  orderId: "ord-1", number: "DB-1124-802790", token: "tok123", email: "jan@example.com",
  lines: [{ name: "Słoneczna", priceGr: 14900, qty: 1 }], delivery: { label: "Dostawa: strefa 1", priceGr: 1500 }, expiresAt: 1_900_000_000,
};

describe("checkoutParams", () => {
  const p = checkoutParams(input, "https://dobrana-zamowienia.lukaszzychal.dev");
  it("payment has a description with the app name and order number (Stripe Description column)", () => {
    expect(p.payment_intent_data?.description).toBe("Dobrana (demo) · zamówienie DB-1124-802790");
  });
  it("session and payment metadata carry the app and order ids", () => {
    for (const m of [p.metadata, p.payment_intent_data?.metadata]) expect(m).toEqual({ app: APP_ID, order_id: "ord-1", number: "DB-1124-802790" });
  });
  it("amounts in PLN, delivery as a separate line, return to the status page with the token", () => {
    expect(p.line_items).toHaveLength(2);
    expect(p.line_items?.every((l) => l.price_data?.currency === "pln")).toBe(true);
    expect(p.success_url).toBe("https://dobrana-zamowienia.lukaszzychal.dev/zamowienie/?t=tok123&platnosc=ok");
    expect(p).not.toHaveProperty("payment_method_types");
  });
});
