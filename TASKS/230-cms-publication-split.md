# Task #230: cms-service §12 — split `publication.service.ts` (finish the publisher extraction)

**Status**: In Progress
**Branch**: `feature/230-cms-publication-split`
**Source**: `docs/PRODUCTION_READINESS.json` → cms-service `t3_backlog`
("Split publication.service.ts and merge the two publish implementations").

---

## Problem

`publication.service.ts` was partially split earlier: `PublicationCrudService`
and `PublicationPublisherService` exist, the controller already calls the
publisher for publish/unpublish, and the Bull consumer calls it for `publish`.
But the old `PublicationService` still carries a full copy of
`publishPublicationById`, `unpublishPublicationById`, `publishPostAndGetOutput`,
`deletePost` and `getContentByPublication`, and the consumer still calls
`PublicationService.unpublishPublicationById`.

Two implementations of the same flow have already drifted: the publisher copy
does **not** write the `PublicationPublish` / `PublicationUnpublish` audit rows
that the old copy does, so scheduled publishes silently lost their audit trail.

## Decision

Keep one implementation in `PublicationPublisherService`:

- move the audit rows into the publisher (`PublicationPublish`,
  `PublicationUnpublish`, including the `hadPost: false` branch);
- delete the duplicated publish/unpublish helpers from `PublicationService`;
- `PublicationService.deletePublicationById` / `restorePublicationById` delegate
  to the publisher;
- the Bull consumer calls the publisher for `unpublish` too.

`PublicationService` keeps CRUD + scheduling + the update-post flow.

## Non-goals

- The destructive `PublicationJob` entity drop (phase 2, separate migration).
- Any behaviour change beyond restoring the audit rows.

## Validation

- `pnpm --filter @kvads/cms-service test` — publisher spec covers publish
  (post id + audit) and unpublish (delete + audit, no-post branch)
- `pnpm --filter @kvads/cms-service lint` / `build`
- `pnpm readiness:check:ci` — no regressions
