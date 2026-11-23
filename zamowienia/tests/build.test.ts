// Test buildu frontu K2 (uruchamiany po `npm run build`): noindex, brak skryptów w HTML (CSP), nagłówki, strony.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = (p: string) => readFileSync(`dist/${p}`, "utf8");
const PAGES = ["index.html", "zamowienie/index.html", "zamowienie/nowe/index.html"];

describe.skipIf(!existsSync("dist/index.html"))("front K2 (dist)", () => {
  it("każda strona ma noindex i baner demo", () => {
    for (const p of PAGES) {
      expect(page(p)).toMatch(/name="robots" content="noindex, nofollow"/);
      expect(page(p)).toMatch(/Demo: fikcyjna kwiaciarnia, płatność testowa/);
    }
  });
  it("brak skryptów wpisanych w HTML (CSP script-src 'self')", () => {
    for (const p of PAGES) expect(page(p)).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
  });
  it("nagłówki bezpieczeństwa i robots.txt", () => {
    const h = page("_headers");
    expect(h).toMatch(/X-Robots-Tag: noindex, nofollow/);
    expect(h).toMatch(/script-src 'self'/);
    expect(page("robots.txt")).toMatch(/Disallow: \//);
  });
  it("ekran zamówienia ma wszystkie pola z makiety R2-2 i katalog bukietów", () => {
    const html = page("zamowienie/nowe/index.html");
    for (const id of ["zip", "recipientName", "recipientPhone", "street", "flat", "notes", "surprise", "note", "buyerName", "buyerEmail", "buyerPhone", "consent", "pay"]) expect(html).toContain(`id="${id}"`);
    expect(html).toMatch(/data-catalog="\[{&quot;id&quot;:&quot;koralowy-wieczor/);
  });
  it("stopka linkuje do huba Dobrany", () => {
    expect(page("zamowienie/nowe/index.html")).toContain('href="https://dobrana.lukaszzychal.dev/"');
  });
});
