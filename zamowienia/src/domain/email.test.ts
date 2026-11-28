import { describe, expect, it } from "vitest";
import { confirmationEmail } from "./email";

describe("E-mail z potwierdzeniem (podgląd w demo)", () => {
  const base = { number: "DB-1129-ABC12", items: [{ name: "Słoneczna", qty: 1 }], when: "sob. 29.11, 10–12", recipient: "Anna", total: "189 zł", statusUrl: "https://x/zamowienie/?t=abc" };
  it("temat z numerem, treść z bukietem, oknem, odbiorcą i kwotą, link do statusu", () => {
    const m = confirmationEmail(base);
    expect(m.subject).toBe("Zamówienie DB-1129-ABC12 przyjęte");
    const text = m.paragraphs.join(" ");
    for (const s of ["Słoneczna", "sob. 29.11, 10–12", "Anna", "189 zł"]) expect(text).toContain(s);
    expect(m.link.href).toBe(base.statusUrl);
  });
  it("ilość pokazuje tylko przy więcej niż jednej sztuce", () => {
    const m = confirmationEmail({ ...base, items: [{ name: "Słoneczna", qty: 2 }, { name: "Łąka", qty: 1 }] });
    expect(m.paragraphs.join(" ")).toContain("Słoneczna × 2, Łąka.");
  });
});
