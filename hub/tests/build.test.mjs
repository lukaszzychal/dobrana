import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
test("hub: noindex, robots, baner demo", () => {
  const html = read("dist/index.html");
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  assert.match(read("dist/robots.txt"), /Disallow: \//);
  assert.match(html, /Demo: fikcyjna firma/);
});
test("hub: all four stages live with links", () => {
  const html = read("dist/index.html");
  assert.match(html, /href="https:\/\/dobrana-wizytowka\.lukaszzychal\.dev\/"/);
  assert.equal((html.match(/W planie/g) ?? []).length, 0);
  assert.equal((html.match(/Gotowe/g) ?? []).length, 4);
  assert.equal((html.match(/<a class="btn"/g) ?? []).length, 4);
  assert.match(html, /href="https:\/\/dobrana-studio\.lukaszzychal\.dev\/"/);
  assert.match(html, /href="https:\/\/dobrana-panel\.lukaszzychal\.dev\/"/);
  assert.match(html, /href="https:\/\/dobrana-zamowienia\.lukaszzychal\.dev\/"/);
});
test("hub: link to the author's site and 404", () => {
  assert.match(read("dist/index.html"), /href="https:\/\/lukaszzychal\.dev\/pl\/"/);
  assert.match(read("dist/404.html"), /Nie ma takiej strony/);
});

test("hub EN: noindex, lang, one link to K1, no Planned, K4 link, EN author link, language switch", () => {
  const html = read("dist/en/index.html");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  assert.equal((html.match(/href="https:\/\/dobrana-wizytowka\.lukaszzychal\.dev\/"/g) ?? []).length, 1);
  assert.equal((html.match(/Planned/g) ?? []).length, 0);
  assert.match(html, /href="https:\/\/dobrana-studio\.lukaszzychal\.dev\/"/);
  assert.match(html, /Polish only/);
  assert.match(html, /href="https:\/\/lukaszzychal\.dev\/en\/"/);
  assert.match(html, /hreflang="pl"[^>]*href="https:\/\/dobrana\.lukaszzychal\.dev\/"/);
});
test("hub PL: language switch leads to /en/", () => {
  assert.match(read("dist/index.html"), /href="\/en\/" lang="en"/);
});
