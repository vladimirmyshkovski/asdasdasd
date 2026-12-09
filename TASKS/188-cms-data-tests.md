# Task #188: cms-service data correctness and unit tests (T2-4, T2-5)

**Status**: Done — merged in PR #232 (2026-12-09)
**Branch**: `feature/188-cms-data-tests`
**Source**: T2-4 and T2-5 in
[`docs/audits/cms-service-honest-audit-2026-12-09.md`](../docs/audits/cms-service-honest-audit-2026-12-09.md)

---

## Problem

1. `ContentDatabaseProvider.createContent` overrides `raw` with `{}`, so the
   DB never stores the payload and `getContents` always returns an empty raw.
2. `getContents` returns `c.raw` (a decoded JSON value) where gRPC expects a
   string; `getContentById` rebuilds raw from `MessageContent` rows instead of
   the stored value.
3. `PublicationDatabaseProvider.getPublicationsByChannelId` calls the
   `getPublicationsByPlanChannelId` query, so it filters by the plan's channel
   rather than the publication's channel; the controller then overwrites
   `channelId` with `postId`.
4. `Content.raw` is parsed with bare `JSON.parse` and `files.length`; a
   malformed body crashes with a raw TypeError instead of `INVALID_RAW`.
5. `Number(value) * count` has no validation against non-integer or overflow
   amounts; a successfully charged order whose payment operation returns no id
   throws `Not enough balance`.
6. cms-service has no unit tests and is not in the quality gate.

## Scope

1. **Persist raw** — `createContent` stores the parsed payload; content
   versions created by update store their own raw too.
2. **Return raw as a string** — `getContents` JSON-stringifies the stored
   value; `getContentById` returns the stored value.
3. **Correct channel lookup** — use the `getPublicationsByChannelId` query and
   stop remapping `channelId` to `postId`.
4. **Validate raw** — a `parseContentRaw` helper rejects non-JSON and payloads
   without a `files` array with `CmsServiceError(INVALID_RAW)`.
5. **Order amount guard** — integer, positive `count`, safe-integer product;
   payment failures get their own message instead of `Not enough balance`.
6. **Unit tests** — content raw parsing, version increment, error mapping
   (content/plan/publication), org context (guard + interceptor), order amount.
7. **Quality gate** — run `pnpm --filter @kvads/cms-service test` in the build
   job next to telegram.

## Acceptance

- [x] `pnpm --filter @kvads/cms-service test` — 9 suites, 36 tests
- [x] `pnpm --filter @kvads/cms-service exec tsc --noEmit` — 0 errors
- [x] `pnpm lint` — 0 errors (cms + api-gateway)
- [x] `pnpm test:e2e:local:teardown` — 22/22 suites, 261 passed, 1 skipped
- [x] e2e asserts create → list returns the original raw payload and
  by-channel filters on the publication channel

## Not in this task

- T2-6 deps/docs, T2-7 remaining money semantics (F21 payment self-loop),
  T2-8 audit logging — follow-up task.
