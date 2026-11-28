// Run from the project folder with `npm run dev` running (Worker + Stripe sandbox): node tests/e2e/front.e2e.mjs
// Needs puppeteer-core (installed in .shots/) and Chrome. Creates a real test order in the sandbox (expires after 30 min).
// K2 front E2E: 390 px phone, full path up to the redirect to Stripe (sandbox) + status page.
import puppeteer from "puppeteer-core";
import { readFileSync } from "node:fs";
const BASE = "http://127.0.0.1:8787";
const out = process.env.OUT ?? "docs/variants/shots"; // screenshots
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.goto(`${BASE}/zamowienie/nowe/?bukiet=mala-wiosna`, { waitUntil: "networkidle0" });
await p.type("#zip", "02-583"); await wait(1200);
console.log("zone:", await p.$eval("#zone", (e) => e.textContent.trim()));
console.log("countdown:", await p.$eval("#cutoffText", (e) => e.textContent.trim()));
console.log("selected slot:", await p.$eval(".slot.on", (e) => e.textContent.trim()).catch(() => "brak"));
await p.screenshot({ path: `${out}/k2-front-k1.png`, fullPage: true });
await p.click("#next1"); await wait(400);
await p.click("#next2"); await wait(300);
console.log("errors on empty step 2:", await p.$$eval(".field.bad", (fs) => fs.map((f) => f.id)));
await p.type("#recipientName", "Mama"); await p.type("#recipientPhone", "600 100 200"); await p.type("#street", "Puławska 12"); await p.type("#flat", "4");
await p.click("#next2"); await wait(400);
await p.type("#buyerName", "Jan Testowy"); await p.type("#buyerEmail", "jan@example.com"); await p.type("#buyerPhone", "600300400");
await p.click("#pay"); await wait(1200);
console.log("without consent (server error):", await p.$$eval(".field.bad", (fs) => fs.map((f) => f.id)));
await p.screenshot({ path: `${out}/k2-front-k3.png`, fullPage: true });
await p.click("#consent");
await Promise.all([p.waitForNavigation({ timeout: 30000 }).catch(() => null), p.click("#pay")]);
console.log("redirect:", new URL(p.url()).host);
const o = JSON.parse(readFileSync(process.env.LAST_ORDER ?? ".shots/.last-order.json", "utf8"));
await p.goto(`${BASE}/zamowienie/?t=${o.token}&platnosc=ok`, { waitUntil: "networkidle0" }); await wait(800);
console.log("status:", await p.$eval("#status h1", (e) => e.textContent.trim()));
await p.screenshot({ path: `${out}/k2-front-status.png`, fullPage: true });
const d = await b.newPage(); await d.setViewport({ width: 1440, height: 900 });
await d.goto(`${BASE}/zamowienie/nowe/?bukiet=mala-wiosna`, { waitUntil: "networkidle0" }); await d.type("#zip", "02-583"); await wait(1200); await d.type("#recipientName", "Mama");
await d.screenshot({ path: `${out}/k2-front-desktop.png`, fullPage: true });
console.log("horizontal scroll (390):", await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), "| JS errors:", errs.length ? errs.join(" | ") : "none");
await b.close();
