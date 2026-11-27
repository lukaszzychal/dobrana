import { describe, expect, it } from "vitest";
import { sampleOrders, STEP_MINUTES } from "./samples";
import { FLOW } from "./status";

const at = (iso: string) => new Date(iso);

describe("zamówienia przykładowe (tryb pokazowy)", () => {
  it("ten sam czas daje ten sam wynik, dzień i numer z daty w Warszawie", () => {
    const a = sampleOrders(at("2026-11-27T10:07:00+01:00"));
    expect(sampleOrders(at("2026-11-27T10:07:30+01:00"))).toEqual(a);
    expect(a).toHaveLength(6);
    expect(a.every((o) => o.sample && o.number.startsWith("DB-1127-PRZ") && o.slot.startsWith("2026-11-27T"))).toBe(true);
    // Po północy w Warszawie (ale jeszcze 23:xx UTC) już następny dzień.
    expect(sampleOrders(at("2026-11-27T23:30:00Z"))[0]!.slot.startsWith("2026-11-28")).toBe(true);
  });
  it("okna zawsze przed nami: bieżące i dwa następne; wieczorem i w niedzielę następny dzień roboczy", () => {
    const hours = (iso: string) => [...new Set(sampleOrders(at(iso)).map((o) => o.slot))].sort();
    expect(hours("2026-11-27T13:10:00+01:00")).toEqual(["2026-11-27T12", "2026-11-27T14", "2026-11-27T16"]);
    expect(hours("2026-11-27T19:30:00+01:00")).toEqual(["2026-11-27T18"]);
    expect(hours("2026-11-27T17:45:00+01:00")).toEqual(["2026-11-27T16", "2026-11-27T18"]);
    expect(hours("2026-11-27T21:00:00+01:00")).toEqual(["2026-11-28T10", "2026-11-28T12", "2026-11-28T14"]);
    // Sobota wieczór → poniedziałek (niedziela zamknięta).
    expect(hours("2026-11-28T21:00:00+01:00")[0]).toBe("2026-11-30T10");
    expect(hours("2026-11-29T11:00:00+01:00")[0]).toBe("2026-11-30T10");
  });
  it("każde przechodzi o jeden etap co kilka minut, w różnym czasie (nie wszystkie naraz)", () => {
    const before = sampleOrders(at("2026-11-27T10:00:00+01:00"));
    const after = sampleOrders(at(`2026-11-27T10:0${STEP_MINUTES}:00+01:00`));
    for (const [i, o] of before.entries()) {
      const next = FLOW[(FLOW.indexOf(o.status) + 1) % FLOW.length];
      expect(after[i]!.status).toBe(next);
    }
    const a = sampleOrders(at("2026-11-27T10:03:00+01:00"));
    const b = sampleOrders(at("2026-11-27T10:04:00+01:00"));
    const changed = b.filter((o, i) => o.status !== a[i]!.status).length;
    expect(changed).toBeGreaterThan(0);
    expect(changed).toBeLessThan(before.length);
  });
  it("w ciągu dnia pokazują wszystkie etapy", () => {
    const seen = new Set(sampleOrders(at("2026-11-27T12:00:00+01:00")).map((o) => o.status));
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });
});
