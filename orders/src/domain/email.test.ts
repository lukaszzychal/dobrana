import { describe, expect, it } from "vitest";
import { confirmationEmail } from "./email";

describe("Confirmation e-mail (demo preview)", () => {
  const base = { number: "DB-1129-ABC12", items: [{ name: "Słoneczna", qty: 1 }], when: "sob. 29.11, 10–12", recipient: "Anna", total: "189 zł", statusUrl: "https://x/zamowienie/?t=abc" };
  it("subject with the number; body with bouquet, slot, recipient and total; link to status", () => {
    const m = confirmationEmail(base);
    expect(m.subject).toBe("Zamówienie DB-1129-ABC12 przyjęte");
    const text = m.paragraphs.join(" ");
    for (const s of ["Słoneczna", "sob. 29.11, 10–12", "Anna", "189 zł"]) expect(text).toContain(s);
    expect(m.link.href).toBe(base.statusUrl);
  });
  it("shows quantity only for more than one item", () => {
    const m = confirmationEmail({ ...base, items: [{ name: "Słoneczna", qty: 2 }, { name: "Łąka", qty: 1 }] });
    expect(m.paragraphs.join(" ")).toContain("Słoneczna × 2, Łąka.");
  });
});
