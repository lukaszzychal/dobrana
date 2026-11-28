import { describe, expect, it } from "vitest";
import { FLOW, NEXT_ACTION, STATUS_LABEL, transition } from "./status";

describe("transition: one step forward or back", () => {
  it("do przodu przez wszystkie etapy", () => {
    expect(transition("paid", "paid", "forward")).toEqual({ ok: true, from: "paid", to: "preparing" });
    expect(transition("preparing", "preparing", "forward")).toEqual({ ok: true, from: "preparing", to: "on_the_way" });
    expect(transition("on_the_way", "on_the_way", "forward")).toEqual({ ok: true, from: "on_the_way", to: "delivered" });
  });
  it("one step back (fixing a mistake), also from Delivered", () => {
    expect(transition("delivered", "delivered", "back")).toEqual({ ok: true, from: "delivered", to: "on_the_way" });
    expect(transition("preparing", "preparing", "back")).toEqual({ ok: true, from: "preparing", to: "paid" });
  });
  it("not past the end and not before Paid", () => {
    expect(transition("delivered", "delivered", "forward")).toEqual({ ok: false, error: "at_end" });
    expect(transition("paid", "paid", "back")).toEqual({ ok: false, error: "at_start" });
  });
  it("unpaid and cancelled are outside the dashboard", () => {
    expect(transition("pending_payment", "pending_payment", "forward")).toEqual({ ok: false, error: "not_in_flow" });
    expect(transition("cancelled", "cancelled", "back")).toEqual({ ok: false, error: "not_in_flow" });
    expect(transition("cokolwiek", "cokolwiek", "forward")).toEqual({ ok: false, error: "not_in_flow" });
  });
  it("a second click on a stale view is rejected (never skips two stages)", () => {
    // The first click already moved paid → preparing; the second was sent while still seeing "paid".
    expect(transition("preparing", "paid", "forward")).toEqual({ ok: false, error: "stale" });
  });
  it("every stage has a label and all but the last have a next button", () => {
    for (const s of FLOW) expect(STATUS_LABEL[s]).toBeTruthy();
    expect(FLOW.filter((s) => NEXT_ACTION[s] === null)).toEqual(["delivered"]);
  });
});
