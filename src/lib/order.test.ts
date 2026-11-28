import { describe, expect, it } from "vitest";
import { buildOrderMessage, mailtoLink, whatsappLink } from "./order";
import { NOTES, noteFor } from "./notes";

const bouquet = { name: "Mała Wiosna", price: 249 };

describe("buildOrderMessage", () => {
  it("includes name, price, person, occasion and card note", () => {
    const m = buildOrderMessage({ bouquet, who: "mama", occasion: "urodziny", note: "Wszystkiego dobrego." });
    expect(m).toContain("„Mała Wiosna”");
    expect(m).toContain("od 249 zł");
    expect(m).toContain("mamy lub babci");
    expect(m).toContain("urodziny");
    expect(m).toContain("Bilecik: „Wszystkiego dobrego.”");
  });
  it("skips missing answers", () => {
    const m = buildOrderMessage({ bouquet, note: "x" });
    expect(m).not.toContain("Okazja:");
    expect(m).not.toContain("Kwiaty są dla");
  });
  it("ends with a request for date and delivery cost on a separate line", () => {
    const lines = buildOrderMessage({ bouquet, note: "x" }).split("\n");
    expect(lines.at(-1)).toMatch(/termin/);
  });
});

describe("linki", () => {
  const text = "Cześć & „test”\nlinia 2? 100% #1";
  it("whatsapp koduje znaki specjalne i polskie litery", () => {
    const url = whatsappLink("48000000000", text);
    expect(url.startsWith("https://wa.me/48000000000?text=")).toBe(true);
    const back = decodeURIComponent(url.split("?text=")[1]);
    expect(back).toBe(text);
  });
  it("whatsapp usuwa znaki niecyfrowe z numeru", () => {
    expect(whatsappLink("+48 000-000-000", "a")).toContain("wa.me/48000000000");
  });
  it("mailto encodes subject and body", () => {
    const url = mailtoLink("a@example.test", "Zamówienie: Mała Wiosna", text);
    expect(url.startsWith("mailto:a@example.test?subject=")).toBe(true);
    expect(decodeURIComponent(url.split("&body=")[1])).toBe(text);
  });
});

describe("podpowiedzi na bilecik", () => {
  it("every occasion has at least 3 suggestions", () => {
    for (const k of Object.keys(NOTES)) expect(NOTES[k as keyof typeof NOTES].length).toBeGreaterThanOrEqual(3);
  });
  it("noteFor cycles and never returns empty text", () => {
    const first = noteFor("rocznica", 0);
    expect(first.length).toBeGreaterThan(5);
    expect(noteFor("rocznica", NOTES.rocznica.length)).toBe(first);
    expect(noteFor(undefined, 0)).toBe(noteFor("bez", 0));
  });
});
