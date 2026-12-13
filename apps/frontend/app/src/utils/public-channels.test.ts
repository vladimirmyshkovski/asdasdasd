import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { notAddedYet, picked } from "./public-channels.ts";

test("notAddedYet hides channels the app already stores", () => {
  const admined = [
    { username: "alpha" },
    { username: "beta" },
    { username: "gamma" },
  ];
  assert.deepEqual(
    notAddedYet(admined, [{ username: "beta" }]),
    [{ username: "alpha" }, { username: "gamma" }],
  );
});

test("notAddedYet tolerates empty lists and duplicate usernames", () => {
  assert.deepEqual(notAddedYet([], [{ username: "alpha" }]), []);
  const admined = [{ username: "alpha", channelId: "1" }];
  assert.deepEqual(
    notAddedYet(admined, [
      { username: "alpha" },
      { username: "alpha" },
    ]),
    [],
  );
});

test("picked returns only checked participants of one prefix", () => {
  const formData = new FormData();
  formData.append("intent", "add");
  formData.append("active:alpha", "on");
  formData.append("active:beta", "on");
  formData.append("remove:42", "on");
  formData.append("active:gamma", "");

  assert.deepEqual(picked(formData, "active:"), ["alpha", "beta"]);
  assert.deepEqual(picked(formData, "remove:"), ["42"]);
  assert.deepEqual(picked(formData, "missing:"), []);
});

test("fragment route stays a layout-free Astro partial", () => {
  const source = readFileSync(
    new URL(
      "../pages/telegram/apps/[id]/public-channels/partial.astro",
      import.meta.url,
    ),
    "utf8",
  );
  // htmx swaps this markup into #public-channels: a layout here would nest a
  // second shell into the page, and without `partial` Astro would prepend a
  // doctype plus its injected head elements to the fragment.
  assert.doesNotMatch(source, /layouts\//);
  assert.match(source, /^export const partial = true;$/m);
  assert.match(source, /PublicChannelsTable/);
});

test("the table posts both intents at the fragment route", () => {
  const source = readFileSync(
    new URL(
      "../components/telegram/channels/PublicChannelsTable.astro",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(source, /name="intent" value="add"/);
  assert.match(source, /name="intent" value="delete"/);
  assert.match(source, /hx-target="#public-channels"/);
});
