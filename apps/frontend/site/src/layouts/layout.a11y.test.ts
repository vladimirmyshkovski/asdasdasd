import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const layout = readFileSync(new URL("./Layout.astro", import.meta.url), "utf8");

test("layout honours prefers-reduced-motion for CSS and view transitions", () => {
  assert.match(layout, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(layout, /animation-duration: 0\.01ms !important/);
  assert.match(layout, /::view-transition-new\(\*\)/);
});

test("layout keeps the skip link and the main landmark", () => {
  assert.match(layout, /href="#main"/);
  assert.match(layout, /<main id="main">/);
});
