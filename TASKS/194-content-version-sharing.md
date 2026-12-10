# Task #194: Content versioning — shared MessageContent rows (port of #222)

**Status**: Done
**Branch**: `feature/194-content-version-sharing`
**Source**: PR #222 (`fix/version-content-system`, @drdrake6) — ported onto develop, not cherry-picked

---

## Problem

A content is a chain of versions (`Content.versionId` / `prev` / `next`), but
every version owned its own `MessageContent` rows (the link lived on
`MessageContent.content`). Updating a version therefore duplicated **every**
message, even the ones that did not change: `messages × versions` rows.
The Telegram diff also matched messages by array position + `prev`, so an
edited message could not be told apart from a replaced one.

## Scope

1. **Schema** — move the album link to `Content.messages` with link property
   `position`; drop `MessageContent.content`; migration `00014` with backfill
   of existing rows (ordered by `createdAt, id`).
2. **cms-service** — compose a version in one Gel transaction; share unchanged
   rows; create the next generation (`prev`) only for edited messages; append
   the new version after the chain head; reject a `prevId` from another
   version with `CONTENT_CONFLICT`; keep the head `raw` projection untouched.
3. **Error contract** — `CONFLICT = 4` in `cms/content.proto`,
   `CONTENT_CONFLICT` in `CmsErrorCode`, mapping in content/plan/publication
   helpers and in api-gateway (`CONTENT_CONFLICT` → GraphQL error).
4. **api-gateway** — `Content.messages` is hidden (`@HideField`) and empty in
   the fallbacks; the album is still exposed through `raw`.
5. **telegram-service** — diff by shared id / `prev` / position; edited
   messages are blanked to the changed parts; adding a message to a published
   album is rejected with `CAN_NOT_ADD_FILE_WHILE_EDITING`.
6. **Tests/docs** — unit tests for sharing/conflict/head-append, comparor spec,
   e2e versioning block, `docs/services/CMS.md` + `cms-service/AGENTS.md`,
   decision file.

## Acceptance

- [x] `pnpm --filter @kvads/cms-service lint` — 0 errors
- [x] `pnpm --filter @kvads/cms-service test` — 12 suites / 53 tests green
- [x] `pnpm --filter @kvads/cms-service build` — green
- [x] `pnpm --filter telegram-service lint/test/build` — 15 suites / 72 tests green
- [x] `pnpm --filter @kvads/api-gateway lint/build` — 0 errors, build green
- [x] `pnpm test:e2e:local:teardown` — 22 suites / 265 passed, 1 skipped
- [x] migration `00014` applies on a fresh Gel 7.1 database (e2e stack + manual `00001…00014` run)

## Notes

- Ported by hand: the PR branched from `c3f0792fe` (before #185–#190), its
  generated artifacts predate tenant scoping and conflict with develop's
  migration `00013`. Only the real source files were taken; `queries.*` and
  the generated interfaces were regenerated on Gel 7.1 against develop's
  schema, migration `00014` was created `ONTO m1mkdg7`.
- `cache.provider.ts` from the PR is dropped — develop removed that file.

## Result

Merged in PR #238 (`a4554025c feat(cms): #194 share MessageContent rows between content versions`).
All acceptance items above are green; `pnpm test:e2e:local:teardown` ran
22 suites / 265 passed / 1 skipped. Original author @drdrake6 credited in the
commit trailer.
