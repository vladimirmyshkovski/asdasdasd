# Task #209: cms-service §6 — UUID/enum/date validation for plan, publication and order

**Status**: In Progress
**Branch**: `feature/209-cms-payload-validation`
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
  create/update, `order.controller.ts` create joins/views/emojis executions.
- Proto: append `INVALID_STATUS = 13` to `PublicationServiceErrorCode`
  (append-only, BC-safe), regenerate the CMS proto, map it in
  `CmsErrorCode` and the publication/plan/order/content helpers.

### api-gateway

- REST DTOs: `@IsDateString()` on plan create/update and order create dates;
  `@IsIn(PUBLICATION_STATUSES)` on publication status and `@IsDateString()` on
  publication dates (`libs/proto/src/target/cms/publication/dto`).
- New e2e `test/cms/validation.e2e-spec.ts`: invalid date, invalid status and
  inverted range return 400 for plan/publication/order.

### Docs

- Readiness JSON/MD: §6 item closed, next_steps updated.
- `apps/backend/cms-service/AGENTS.md`: note the validation helper.

## Acceptance

- [ ] `pnpm --filter @kvads/proto build` after the enum change
- [ ] `pnpm --filter @kvads/cms-service lint/build/test` — green
- [ ] `pnpm --filter @kvads/api-gateway lint/build/test` — green
- [ ] new validation e2e green; full `pnpm test:e2e` — green
- [ ] invalid date/status/range never reaches EdgeQL (gRPC `INVALID_*`, REST 400)
