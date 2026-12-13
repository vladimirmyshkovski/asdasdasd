import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const layouts = ["Layout.astro", "Dashboard.astro"].map((file) => ({
  file,
  source: readFileSync(new URL(`./${file}`, import.meta.url), "utf8"),
}));

for (const { file, source } of layouts) {
  test(`${file} honours prefers-reduced-motion`, () => {
    assert.match(source, /@media \(prefers-reduced-motion: reduce\)/);
    assert.match(source, /animation-duration: 0\.01ms !important/);
  });

  test(`${file} keeps the skip link and the main landmark`, () => {
    assert.match(source, /href="#main"/);
    assert.match(source, /<main id="main">/);
    assert.match(source, /<h1 class="sr-only">/);
  });
}
