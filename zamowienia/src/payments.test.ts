import { describe, expect, it } from "vitest";
import { APP_ID, checkoutParams } from "./payments";

const input = {
  orderId: "ord-1", number: "DB-1124-802790", token: "tok123", email: "jan@example.com",
  lines: [{ name: "Słoneczna", priceGr: 14900, qty: 1 }], delivery: { label: "Dostawa: strefa 1", priceGr: 1500 }, expiresAt: 1_900_000_000,
};

describe("checkoutParams", () => {
  const p = checkoutParams(input, "https://dobrana-zamowienia.lukaszzychal.dev");
  it("płatność ma opis z nazwą aplikacji i numerem zamówienia (kolumna Description w Stripe)", () => {
    expect(p.payment_intent_data?.description).toBe("Dobrana (demo) · zamówienie DB-1124-802790");
  });
  it("metadane sesji i płatności mają identyfikator aplikacji oraz zamówienia", () => {
    for (const m of [p.metadata, p.payment_intent_data?.metadata]) expect(m).toEqual({ app: APP_ID, order_id: "ord-1", number: "DB-1124-802790" });
  });
  it("kwoty w PLN, dostawa jako osobna pozycja, powrót na stronę statusu z tokenem", () => {
    expect(p.line_items).toHaveLength(2);
    expect(p.line_items?.every((l) => l.price_data?.currency === "pln")).toBe(true);
    expect(p.success_url).toBe("https://dobrana-zamowienia.lukaszzychal.dev/zamowienie/?t=tok123&platnosc=ok");
    expect(p).not.toHaveProperty("payment_method_types");
  });
});
