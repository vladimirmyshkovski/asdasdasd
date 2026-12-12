# Task #223: cms-service §14 — retire the legacy `PublicationJob` writes

**Status**: In Progress
**Branch**: `feature/223-publication-job-deprecation`
**Source**: `docs/PRODUCTION_READINESS.json` → cms-service `t3_backlog` §14
("Deprecation/removal plan for legacy `PublicationJob` semantics");
`docs/audits/cms-service-reaudit-2026-12-10.md` row 14.

---

## Problem

`PublicationJob` is a Gel entity left over from the pre-Bull scheduler. It is
written on every publish/unpublish/update **task creation**, but:

- both `createPublishTask`/`createUpdateTask`/`createUnpublishTask` copies
  (`publication.service.ts`, `publisher/publication.publisher.service.ts`)
  have **no callers** — the controller and consumer call
  `publishPublicationById`/`unpublishPublicationById` directly;
- `getJobById` has **no callers**, so the rows are never read;
- the entity only stores `publication` + `jobId`; the `startAt`/`endAt`/
  `organizationId` passed by the dead call sites are not fields of the type;
- Bull already owns scheduling (deterministic `jobId`, delay, retries,
  backoff, DLQ).

So the type is write-only from dead code: pure drift, and a second scheduler
that can disagree with Bull.

## Design

Phase 1 (this task, code only, no migration):

- Delete the six dead task methods (both copies) — they are the only writers.
- Delete `PublicationJobDatabaseProvider` and its module registration; drop
  the now-unused `createJob`/`getJobById` imports and DTOs from
  `publication/provider/db.provider.ts`.
- Keep the `PublicationJob` type in `default.esdl` and the generated EdgeQL
  for now — dropping a type is a destructive Gel migration and needs a
  backup window, not a code PR.

Phase 2 (documented, not done here):

- Ship one release with phase 1 (no new rows), take a Gel backup, generate
  `DROP TYPE PublicationJob` + the `Publication.jobs` link removal, deploy,
  and delete the entity block + regenerated EdgeQL afterwards.

The plan lives in `docs/cms/PUBLICATION_JOB_DEPRECATION.md` with the evidence
(no readers, writers deleted) so the follow-up migration has a paper trail.

## Acceptance

- [x] Six dead task methods removed
- [x] `PublicationJobDatabaseProvider` gone from code and module wiring
- [x] No `createJob`/`getJobById` references left in `src/`
- [x] Entity + generated EdgeQL untouched (phase 2 needs a migration)
- [x] Deprecation plan documented
- [x] Readiness JSON/MD: cms-service §14 removed, milestone added
