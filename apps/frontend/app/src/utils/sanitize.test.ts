import test from "node:test";
import assert from "node:assert/strict";
import { sanitizePublicationHtml } from "./sanitize.ts";

test("keeps allowed formatting", () => {
  const html =
    '<p>Hello <b>world</b> <a href="https://example.com">link</a></p>';
  assert.equal(
    sanitizePublicationHtml(html),
    '<p>Hello <b>world</b> <a href="https://example.com" rel="noopener noreferrer nofollow">link</a></p>',
  );
});

test("strips scripts, event handlers and javascript: urls", () => {
  const html =
    '<p onclick="alert(1)">x</p><script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">y</a>';
  const clean = sanitizePublicationHtml(html);
  assert.ok(!clean.includes("<script"));
  assert.ok(!clean.includes("onerror"));
  assert.ok(!clean.includes("onclick"));
  assert.ok(!clean.includes("javascript:"));
  assert.ok(clean.includes("<p>x</p>"));
});

test("drops unknown tags but keeps their text", () => {
  assert.equal(sanitizePublicationHtml("<div>text</div>"), "text");
});
