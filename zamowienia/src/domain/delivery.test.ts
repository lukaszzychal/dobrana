import { describe, expect, it } from "vitest";
import { addDays, canBook, deliveryDays, minutesToCutoff, slotsFor, warsawTime } from "./delivery";
import { normalizeZip, zoneFor } from "./zones";
import { formatPln, orderTotal } from "./money";

// Pomocnik: chwila podana w czasie warszawskim (zimą UTC+1, latem UTC+2).
const waw = (iso: string, offset = "+01:00") => new Date(`${iso}${offset}`);

describe("strefy po kodzie pocztowym", () => {
  it("normalizuje format kodu", () => {
    expect(normalizeZip("02583")).toBe("02-583");
    expect(normalizeZip(" 02-583 ")).toBe("02-583");
    expect(normalizeZip("2-583")).toBeNull();
    expect(normalizeZip("02-58a")).toBeNull();
  });
  it("przypisuje strefy i odrzuca kody spoza Warszawy", () => {
    expect(zoneFor("02-583")?.id).toBe(1);
    expect(zoneFor("00-001")?.id).toBe(1);
    expect(zoneFor("03-100")?.id).toBe(2);
    expect(zoneFor("04-999")?.id).toBe(2);
    expect(zoneFor("05-500")).toBeNull();
    expect(zoneFor("00-000")).toBeNull();
    expect(zoneFor("abc")).toBeNull();
  });
});

describe("czas warszawski", () => {
  it("liczy godzinę lokalną zimą i latem", () => {
    expect(warsawTime(new Date("2026-11-23T10:20:00Z"))).toMatchObject({ date: "2026-11-23", hour: 11, minute: 20, weekday: 1 });
    expect(warsawTime(new Date("2026-07-01T10:20:00Z"))).toMatchObject({ hour: 12, minute: 20 });
  });
  it("obsługuje zmianę czasu (29.03.2026, 02:00 → 03:00)", () => {
    expect(warsawTime(new Date("2026-03-29T00:30:00Z")).hour).toBe(1);
    expect(warsawTime(new Date("2026-03-29T01:30:00Z")).hour).toBe(3);
  });
  it("dodaje dni przez koniec miesiąca i roku", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("okna dostawy", () => {
  it("dziś: minione okna i okna bez czasu na ułożenie bukietu są niedostępne", () => {
    const s = slotsFor("2026-11-23", waw("2026-11-23T11:20:00"));
    expect(s.map((x) => [x.start, x.status])).toEqual([[10, "past"], [12, "too_soon"], [14, "free"], [16, "free"], [18, "free"]]);
  });
  it("odcięcie o 14:00: o 13:59 dziś się da, o 14:00 już nie", () => {
    expect(slotsFor("2026-11-23", waw("2026-11-23T13:59:00")).filter((x) => x.status === "free").map((x) => x.start)).toEqual([16, 18]);
    expect(slotsFor("2026-11-23", waw("2026-11-23T14:00:00")).map((x) => x.status)).toEqual(["past", "past", "past", "too_soon", "too_soon"]);
  });
  it("limit miejsc: ostatnie miejsca i pełne okno", () => {
    const now = waw("2026-11-23T08:00:00");
    const s = slotsFor("2026-11-24", now, { "2026-11-24T10": 2, "2026-11-24T12": 4, "2026-11-24T14": 9 });
    expect(s.map((x) => x.status)).toEqual(["last", "full", "full", "free", "free"]);
    expect(s[0]?.left).toBe(2);
  });
  it("niedziela jest zamknięta", () => {
    expect(slotsFor("2026-11-29", waw("2026-11-27T09:00:00")).every((x) => x.status === "closed")).toBe(true);
  });
  it("dni dostawy pomijają niedzielę i dzisiejszy dzień po 14:00", () => {
    expect(deliveryDays(waw("2026-11-27T15:00:00"), 3)).toEqual(["2026-11-28", "2026-11-30", "2026-12-01"]);
    expect(deliveryDays(waw("2026-11-23T11:20:00"), 2)).toEqual(["2026-11-23", "2026-11-24"]);
  });
  it("minuty do odcięcia albo null", () => {
    expect(minutesToCutoff(waw("2026-11-23T11:20:00"))).toBe(160);
    expect(minutesToCutoff(waw("2026-11-23T14:05:00"))).toBeNull();
    expect(minutesToCutoff(waw("2026-11-29T09:00:00"))).toBeNull();
    expect(minutesToCutoff(waw("2026-11-23T11:20:00"), { "2026-11-23T14": 4, "2026-11-23T16": 4, "2026-11-23T18": 4 })).toBeNull();
  });
  it("walidacja serwera: tylko poprawne i wolne okna", () => {
    const now = waw("2026-11-23T11:20:00");
    expect(canBook("2026-11-23T14", now)).toBe(true);
    expect(canBook("2026-11-23T12", now)).toBe(false);
    expect(canBook("2026-11-24T10", now, { "2026-11-24T10": 4 })).toBe(false);
    expect(canBook("2026-11-24T11", now)).toBe(false);
    expect(canBook("zle", now)).toBe(false);
  });
});

describe("suma zamówienia", () => {
  it("liczy w groszach i dolicza dostawę", () => {
    const z = zoneFor("02-583")!;
    expect(orderTotal([{ priceGr: 18900, qty: 1 }], z)).toEqual({ itemsGr: 18900, deliveryGr: 1500, totalGr: 20400 });
    expect(formatPln(20400)).toBe("204 zł");
    expect(formatPln(1999)).toBe("19,99 zł");
  });
  it("odrzuca pusty koszyk, złe ceny i ilości", () => {
    const z = zoneFor("02-583")!;
    expect(() => orderTotal([], z)).toThrow();
    expect(() => orderTotal([{ priceGr: 0, qty: 1 }], z)).toThrow();
    expect(() => orderTotal([{ priceGr: 18900, qty: 11 }], z)).toThrow();
    expect(() => orderTotal([{ priceGr: 18900, qty: 1.5 }], z)).toThrow();
  });
});
