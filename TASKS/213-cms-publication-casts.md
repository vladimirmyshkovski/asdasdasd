# Task #213: cms-service §1 — remove boundary casts in publication mapping

**Status**: Done
**Branch**: `feature/213-cms-publication-casts` (merged as `c420929ea`, PR #263, 2026-12-12)
**Source**: `docs/PRODUCTION_READINESS.json` → cms-service `t3_backlog` §1; `docs/audits/cms-service-reaudit-2026-12-10.md` §1.

---

## Problem

`publication.service.ts` returns EdgeQL rows to the gRPC layer through
`as unknown as GetPublicationByIdOutputDto` (line ~386) and
`as unknown as GetPublicationsByPlanChannelIdSuccessResponseDto` (line ~409).
The cast switches off structural checking: a field renamed in the generated
query or the proto DTO would compile and surface only at runtime.

## Scope

- `getPublicationById`: return the provider row without the cast, or map it
  explicitly field by field if the generated row type genuinely differs.
- `getPublicationsByPlanChannelId`: same for the success payload.
- No wire-format change: keys, nullability and date strings stay as the
  current handlers serialize them.
- If a real shape difference is found (e.g. a status union or an extra
  counter), the mapping names it instead of hiding it in a cast.

## Acceptance

- [x] neither `as unknown as` nor `as never` remains in
      `apps/backend/cms-service/src/publication/publication.service.ts`
- [x] `pnpm --filter @kvads/cms-service lint/build/test` — green (14 suites / 62 tests)
- [x] cms publication e2e unchanged (same REST payloads)
- [x] readiness JSON/MD updated
