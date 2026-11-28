// K2 front build test (run after `npm run build`): noindex, no inline scripts (CSP), headers, pages.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = (p: string) => readFileSync(`dist/${p}`, "utf8");
const PAGES = ["index.html", "zamowienie/index.html", "zamowienie/nowe/index.html"];

describe.skipIf(!existsSync("dist/index.html"))("front K2 (dist)", () => {
  it("every page has noindex and the demo banner", () => {
    for (const p of PAGES) {
      expect(page(p)).toMatch(/name="robots" content="noindex, nofollow"/);
      expect(page(p)).toMatch(/Demo: fikcyjna kwiaciarnia, płatność testowa/);
    }
  });
  it("no inline scripts in HTML (CSP script-src 'self')", () => {
    for (const p of PAGES) expect(page(p)).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
  });
  it("security headers and robots.txt", () => {
    const h = page("_headers");
    expect(h).toMatch(/X-Robots-Tag: noindex, nofollow/);
    expect(h).toMatch(/script-src 'self'/);
    expect(page("robots.txt")).toMatch(/Disallow: \//);
  });
  it("the order screen has every field from mockup R2-2 and the bouquet catalogue", () => {
    const html = page("zamowienie/nowe/index.html");
    for (const id of ["zip", "recipientName", "recipientPhone", "street", "flat", "notes", "surprise", "note", "buyerName", "buyerEmail", "buyerPhone", "consent", "pay"]) expect(html).toContain(`id="${id}"`);
    expect(html).toMatch(/data-catalog="\[{&quot;id&quot;:&quot;koralowy-wieczor/);
  });
  it("the demo cheat sheet is on the list and order pages and matches the rules (zones, cut-off, BLIK)", async () => {
    const { zoneFor } = await import("../src/domain/zones");
    const { CUTOFF_HOUR, SLOT_CAPACITY } = await import("../src/domain/delivery");
    for (const p of ["index.html", "zamowienie/nowe/index.html"]) {
      const html = page(p);
      expect(html).toContain('class="demo-help"');
      expect(html).toContain("4242 4242 4242 4242");
      expect(html).toContain(`do ${CUTOFF_HOUR}:00`);
      expect(html).toContain(`mieszczą się ${SLOT_CAPACITY} dostawy`);
      expect(html).not.toMatch(/tylko odbiór osobisty/);
    }
    expect(zoneFor("00-001")?.id).toBe(1); expect(zoneFor("02-999")?.id).toBe(1);
    expect(zoneFor("03-000")?.id).toBe(2); expect(zoneFor("04-999")?.id).toBe(2);
    expect(zoneFor("05-500")).toBeNull(); expect(zoneFor("59-300")).toBeNull();
  });
  it("florist dashboard (K3): noindex, dashboard demo banner, external script, view switch and bar", () => {
    const html = page("panel/index.html");
    expect(html).toMatch(/name="robots" content="noindex, nofollow"/);
    expect(html).toMatch(/Demo: panel florysty fikcyjnej kwiaciarni/);
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
    for (const id of ["queue", "board", "bar", "barAct", "sheet", "live", "announce"]) expect(html).toContain(`id="${id}"`);
    expect(html).toContain('data-view="tablica"');
  });
  it("stopka linkuje do huba Dobrany", () => {
    expect(page("zamowienie/nowe/index.html")).toContain('href="https://dobrana.lukaszzychal.dev/"');
  });
});
