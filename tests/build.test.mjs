import { test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const strip = (html) => html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/\s+([.,!?])/g, "$1");
const count = (html, re) => (html.match(re) ?? []).length;

test("default build: noindex, one H1, author-approved headline, no JSON-LD or sitemap", () => {
  execSync("npx astro build", { stdio: "pipe", env: { ...process.env, ALLOW_INDEXING: "false" } });
  const html = read("dist/index.html");
  assert.match(html, /<html lang="pl"/);
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(html, /application\/ld\+json/);
  assert.equal(count(html, /<h1[ >]/g), 1);
  assert.match(strip(html), /Nie musisz znać się na kwiatach\. Wystarczy, że kogoś lubisz\./);
  assert.equal(existsSync("dist/sitemap-index.xml"), false);
  assert.match(read("dist/robots.txt"), /Disallow: \//);
  assert.match(read("dist/_headers"), /X-Robots-Tag: noindex/);
});

test("demo banner, privacy policy and 404 exist", () => {
  assert.match(read("dist/index.html"), /Strona demonstracyjna/);
  assert.ok(existsSync("dist/polityka-prywatnosci/index.html"));
  assert.ok(existsSync("dist/404.html"));
  assert.equal(count(read("dist/404.html"), /<h1[ >]/g), 1);
  assert.equal(count(read("dist/polityka-prywatnosci/index.html"), /<h1[ >]/g), 1);
});

test("accessibility and structure: alt on every image, landmarks, skip link, builder with JS", () => {
  const html = read("dist/index.html");
  const imgs = html.match(/<img\b[^>]*>/g) ?? [];
  assert.ok(imgs.length >= 11, `za mało zdjęć: ${imgs.length}`);
  for (const tag of imgs) assert.match(tag, /\balt="[^"]+"/, `brak alt: ${tag.slice(0, 80)}`);
  for (const tag of imgs) assert.match(tag, /\bwidth="\d+"/, `brak width: ${tag.slice(0, 80)}`);
  assert.match(html, /<main id="tresc"/);
  assert.match(html, /class="skip" href="#tresc"/);
  assert.match(html, /id="kreator"/);
  assert.match(html, /<noscript>/); // zamiennik bez JavaScriptu
  assert.equal(count(html, /<h1[ >]/g), 1);
});

test("local assets: no external hosts (fonts, scripts, images), scripts as files", () => {
  const html = read("dist/index.html");
  assert.doesNotMatch(html, /googleapis|gstatic|cdn\.|unpkg|jsdelivr|cloudflare\.com\/ajax/);
  assert.doesNotMatch(html, /https:\/\/images\.pexels\.com/);
  const scripts = html.match(/<script\b[^>]*>/g) ?? [];
  for (const s of scripts) {
    if (/type="application\/json"/.test(s)) continue;
    assert.match(s, /src="\/_astro\/[^"]+\.js"/, `skrypt inline: ${s}`);
  }
  const csp = read("dist/_headers");
  assert.match(csp, /script-src 'self'/);
});

test("bouquet data reaches the page and includes sample prices", () => {
  const text = strip(read("dist/index.html"));
  assert.match(text, /Mała Wiosna/);
  assert.match(text, /od 249 zł/);
  assert.match(text, /przykładowe/);
});

test("build z ALLOW_INDEXING=true: canonical, JSON-LD (Florist), sitemap, robots Allow", () => {
  execSync("npx astro build --outDir dist-indexable", {
    stdio: "pipe",
    env: { ...process.env, ALLOW_INDEXING: "true", SITE_URL: "https://dobrana.example.test" },
  });
  const html = read("dist-indexable/index.html");
  assert.doesNotMatch(html, /name="robots" content="noindex/);
  assert.match(html, /rel="canonical" href="https:\/\/dobrana\.example\.test\/"/);
  assert.match(html, /"@type":"Florist"/);
  assert.ok(readdirSync("dist-indexable").some((f) => f.startsWith("sitemap")));
  assert.match(read("dist-indexable/robots.txt"), /Allow: \//);
});

test("nawigacja: menu mobilne, prawdziwa sekcja FAQ i brak martwych kotwic", () => {
  execSync("npx astro build", { stdio: "pipe", env: { ...process.env, ALLOW_INDEXING: "false" } });
  const html = read("dist/index.html");
  assert.match(html, /<details class="menu" data-menu>/);
  assert.match(html, /<section class="sec faq" id="faq"/);
  assert.ok(count(html, /<details>/g) >= 4, "FAQ ma mieć co najmniej 4 pytania");
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const anchors = [...html.matchAll(/href="\/#([^"]+)"/g)].map((m) => m[1]);
  assert.ok(anchors.length > 0);
  for (const a of new Set(anchors)) assert.ok(ids.has(a), `kotwica #${a} nie ma celu`);
  // consistency of timing promises and ordering
  const text = strip(html);
  assert.doesNotMatch(text, /jednym kliknięciem/);
  assert.doesNotMatch(text, /Zamiast zgadywania/);
});

test("stopka: link do huba projektu Dobrana", () => {
  const html = read("dist/index.html");
  assert.match(html, /href="https:\/\/dobrana\.lukaszzychal\.dev\/"[^>]*>Wszystkie etapy projektu Dobrana</);
});

test("eyebrow labels only in the hero and builder (no repeated pattern)", () => {
  const html = read("dist/index.html");
  const labels = [...html.matchAll(/<p class="label"[^>]*>([^<]*)<\/p>/g)].map((m) => m[1].trim());
  const allowed = [/^Kwiaciarnia z dostawą/, /^Kreator bukietu$/, /^Przykładowy bukiet$/, /^Pytanie /];
  const extra = labels.filter((l) => !allowed.some((a) => a.test(l)));
  assert.deepEqual(extra, [], "dodatkowe etykiety: " + extra.join(" | "));
});

test("K1 -> K2: \"Zamów z dostawą\" link on every collection bouquet and the ordering URL in the builder", () => {
  const html = read("dist/index.html");
  const links = [...html.matchAll(/href="https:\/\/dobrana-zamowienia\.lukaszzychal\.dev\/zamowienie\/nowe\/\?bukiet=([a-z-]+)"/g)].map((m) => m[1]);
  assert.ok(links.length >= 3, "za mało linków do zamówienia: " + links.length);
  assert.match(html, /data-orders="https:\/\/dobrana-zamowienia\.lukaszzychal\.dev"/);
});
