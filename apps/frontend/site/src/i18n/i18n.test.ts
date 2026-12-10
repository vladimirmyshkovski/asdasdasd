import { test } from "node:test";
import assert from "node:assert/strict";
import { isLocale, useTranslations } from "./index.ts";

test("isLocale accepts only configured locales", () => {
  assert.equal(isLocale("en"), true);
  assert.equal(isLocale("ru"), true);
  assert.equal(isLocale("de"), false);
  assert.equal(isLocale(undefined), false);
});

test("translations fall back to en for unknown locales", () => {
  assert.equal(useTranslations(undefined)("nav.about"), "About");
  assert.equal(useTranslations("de")("nav.about"), "About");
});

test("ru dictionary translates known keys", () => {
  assert.equal(useTranslations("ru")("nav.about"), "О нас");
  assert.notEqual(
    useTranslations("ru")("hero.title"),
    useTranslations("en")("hero.title"),
  );
});
