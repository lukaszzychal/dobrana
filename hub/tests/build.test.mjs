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
test("hub: K1 live z linkiem, K2-K4 planowane bez linku", () => {
  const html = read("dist/index.html");
  assert.match(html, /href="https:\/\/dobrana-wizytowka\.lukaszzychal\.dev\/"/);
  assert.equal((html.match(/W planie/g) ?? []).length, 3);
  assert.equal((html.match(/Gotowe/g) ?? []).length, 1);
  assert.equal((html.match(/<a class="btn"/g) ?? []).length, 1);
});
test("hub: link do strony autora i 404", () => {
  assert.match(read("dist/index.html"), /href="https:\/\/lukaszzychal\.dev\/pl\/"/);
  assert.match(read("dist/404.html"), /Nie ma takiej strony/);
});
