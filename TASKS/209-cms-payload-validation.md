# Task #209: cms-service §6 — UUID/enum/date validation for plan, publication and order

**Status**: Done
**Branch**: `feature/209-cms-payload-validation` (merged PR #253, squash `026e85f58`)
**Source**: `docs/PRODUCTION_READINESS.json` → cms-service `t3_backlog` (§6, 2 points); `docs/audits/cms-service-reaudit-2026-12-10.md` §6.

---

## Problem

§6 scored 4/6. Content already has UUID DTOs, but the other CMS payloads
validate less:

- dates are `@IsString()` and reach EdgeQL `to_datetime(...)`, so an invalid
  value becomes a gRPC `INTERNAL` instead of a 400;
- `Publication.status` is a free string that cms-service casts
  `as PublicationStatus` (2 sites), so a typo reaches the DB enum;
- order date ranges are not checked (`start > end` reaches the DB);
- the GQL path uses schema strings and bypasses the REST DTOs entirely, so the
  cms-service must validate at the handler boundary too.

## Scope

### cms-service

- `src/common/validation.ts`:
  - `PUBLICATION_STATUSES` (`Archived|Created|Planned|Published`, the ESDL
    enum);
  - `parsePublicationStatus(value, fallback?)` → `INVALID_STATUS`;
  - `parseIsoDate(value, 'start'|'end')` → `INVALID_START_DATE` /
    `INVALID_END_DATE`;
  - `assertDateRange(startDate, endDate)` → `INVALID_START_DATE` when
    `start > end`;
  - unit spec.
- Apply at the handler boundary: `publication.service.ts` create/update,
  `publication/crud/publication.crud.service.ts` update, `plan.service.ts`
  create/update, and all six `order.service.ts` create/execution RPCs.
- Proto: append `INVALID_STATUS = 13` to `PublicationServiceErrorCode`
  (append-only, BC-safe), regenerate the CMS proto, map it in
  `CmsErrorCode` and the publication/plan/content helpers. Order has no
  `INVALID_*` code, so its validation errors propagate to the global RPC
  filter there (REST rejects them in the DTO before gRPC).
- `plan.controller.ts` create wraps the service call so a domain error returns
  the plan error envelope instead of gRPC `INTERNAL`.

### api-gateway

- REST DTOs: `@IsDateString()` on plan create/update and order create dates;
  `@IsIn(PUBLICATION_STATUSES)` on publication status and `@IsDateString()` on
  publication dates (`libs/proto/src/target/cms/publication/dto`).
- New e2e `test/cms/validation.e2e-spec.ts`: a malformed date and an unknown
  status return 400 for plan/publication/order, and a valid planned
  publication still creates (201).

### Docs

- Readiness JSON: §6 item removed from `t3_backlog`; readiness MD: milestone.
- `apps/backend/cms-service/AGENTS.md`: note the validation helper.

## Acceptance

- [x] `pnpm --filter @kvads/proto build` after the enum change
- [x] `pnpm --filter @kvads/cms-service lint/build/test` — green (13 suites, 58 tests)
- [x] `pnpm --filter @kvads/api-gateway lint/build/test` — green
- [x] new validation e2e 7/7; full CMS e2e 124/124; full `pnpm test:e2e` 25 suites,
      310 passed, 1 skipped
- [x] malformed date/status returns 400 at REST; an inverted range and a
      date-only value throw `INVALID_START_DATE` / `INVALID_STATUS` in
      cms-service before EdgeQL

## Notes

- `@IsDateString()` accepts a date-only value (`2026-07-05`), which EdgeDB
  `to_datetime` rejects. `parseIsoDate` therefore requires a full datetime with
  seconds, so the DB never sees one — but on REST that cms-service error still
  surfaces as 500 because the gateway turns proto errors into `GraphQLError`
  (pre-existing mapping for all CMS business errors, not introduced here).
- date-only strings are covered by the unit spec, not e2e: asserting the 500
  would pin current gateway mapping instead of the validation behaviour.
- `CreatePublicationRequestDto.status` in cms-service had a `'Planed'` typo and
  a required type; it is now optional and spell-correct, matching the proto
  (`optional string status`) and the ESDL enum.
