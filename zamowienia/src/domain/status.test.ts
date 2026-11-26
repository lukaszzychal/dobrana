import { describe, expect, it } from "vitest";
import { FLOW, NEXT_ACTION, STATUS_LABEL, transition } from "./status";

describe("transition: o jeden krok do przodu lub wstecz", () => {
  it("do przodu przez wszystkie etapy", () => {
    expect(transition("paid", "paid", "forward")).toEqual({ ok: true, from: "paid", to: "preparing" });
    expect(transition("preparing", "preparing", "forward")).toEqual({ ok: true, from: "preparing", to: "on_the_way" });
    expect(transition("on_the_way", "on_the_way", "forward")).toEqual({ ok: true, from: "on_the_way", to: "delivered" });
  });
  it("cofnięcie o jeden krok (poprawka pomyłki), także z „Dostarczone”", () => {
    expect(transition("delivered", "delivered", "back")).toEqual({ ok: true, from: "delivered", to: "on_the_way" });
    expect(transition("preparing", "preparing", "back")).toEqual({ ok: true, from: "preparing", to: "paid" });
  });
  it("nie dalej niż koniec i nie wcześniej niż „Opłacone”", () => {
    expect(transition("delivered", "delivered", "forward")).toEqual({ ok: false, error: "at_end" });
    expect(transition("paid", "paid", "back")).toEqual({ ok: false, error: "at_start" });
  });
  it("nieopłacone i anulowane są poza panelem", () => {
    expect(transition("pending_payment", "pending_payment", "forward")).toEqual({ ok: false, error: "not_in_flow" });
    expect(transition("cancelled", "cancelled", "back")).toEqual({ ok: false, error: "not_in_flow" });
    expect(transition("cokolwiek", "cokolwiek", "forward")).toEqual({ ok: false, error: "not_in_flow" });
  });
  it("drugie kliknięcie na nieaktualnym widoku jest odrzucane (nie przeskakuje o dwa etapy)", () => {
    // Pierwsze kliknięcie przesunęło już paid → preparing; drugie wysłano, widząc jeszcze „paid”.
    expect(transition("preparing", "paid", "forward")).toEqual({ ok: false, error: "stale" });
  });
  it("każdy etap ma etykietę, a przycisk „dalej” mają wszystkie poza ostatnim", () => {
    for (const s of FLOW) expect(STATUS_LABEL[s]).toBeTruthy();
    expect(FLOW.filter((s) => NEXT_ACTION[s] === null)).toEqual(["delivered"]);
  });
});
