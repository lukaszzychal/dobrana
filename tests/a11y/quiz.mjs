// Accessibility test of the bouquet builder state by state: axe on every step and the result, focus after a step change, keyboard navigation, 320 px reflow.
// Usage: node tests/a11y/quiz.mjs [url, default http://localhost:4321/]   (needs playwright-core and @axe-core/playwright, e.g. from ~/.claude/skills/wcag-audit/scripts)
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";
const URL = process.argv[2] || "http://localhost:4321/";
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const b = await chromium.launch({ executablePath: CHROME, headless: true });
const fails = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [dev, opts] of Object.entries({ desktop: { viewport: { width: 1440, height: 900 } }, "320px": { viewport: { width: 320, height: 700 } }, mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } })) {
  const ctx = await b.newContext({ ...opts, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(URL + "#kreator"); await p.waitForLoadState("networkidle").catch(() => {}); await wait(600);
  let step = 0;
  const check = async (name) => {
    const r = await new AxeBuilder({ page: p }).include("#kreator").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    const over = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    console.log(`${dev} ${name}: axe ${r.violations.length}${over ? " | POZIOMY SCROLL" : ""}`);
    r.violations.forEach((v) => fails.push(`${dev} ${name}: ${v.id} (${v.nodes.length}) ${v.nodes[0].target.join(" ").slice(0, 60)}`));
    if (over) fails.push(`${dev} ${name}: przewijanie poziome`);
  };
  await check("start");
  while (await p.$("#next")) {
    step++;
    const first = p.locator("#qbody input[type=radio]").first();
    await first.focus(); await p.keyboard.press("Space"); await wait(150); // keyboard selection
    if (await p.locator("#next").isDisabled()) fails.push(`${dev} krok ${step}: Dalej nadal wyłączone po wyborze`);
    await check(`krok ${step} po wyborze`);
    await p.locator("#next").focus(); await p.keyboard.press("Enter"); await wait(400);
    const active = await p.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
    if (active !== "leg" && active !== "rtitle") fails.push(`${dev} po kroku ${step}: fokus na "${active}" zamiast nagłówka kroku/wyniku`);
    if (step > 8) { fails.push(`${dev}: pętla kroków`); break; }
  }
  await check("wynik");
  const tree = await p.locator("#kreator").ariaSnapshot();
  if ((tree.match(/region/g) || []).length > 1) fails.push(`${dev} wynik: ${(tree.match(/region/g) || []).length}× „region” w drzewie`);
  await ctx.close();
}
await b.close();
console.log(fails.length ? "\nZNALEZISKA:\n" + fails.join("\n") : "\nBez znalezisk.");
process.exit(fails.length ? 1 : 0);
