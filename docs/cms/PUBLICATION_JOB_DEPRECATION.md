# `PublicationJob` deprecation and removal plan

Status: **phase 1 done** (TASKS/223, code only). Phase 2 is the destructive
Gel migration and is deliberately not part of that PR.

## Why it is legacy

`PublicationJob` (`dbschema/default.esdl`) is a Gel entity from the
pre-Bull scheduler: one row per scheduled publish/unpublish/update task,
holding `publication` and `jobId`.

Bull replaced it: the `cms:publication` queue owns delayed jobs with a
deterministic id (`publish:<organizationId>:<publicationId>`), retries,
backoff and a DLQ. The DB rows duplicate the Bull job id and can disagree
with it.

## Evidence collected for phase 1

- The only writers were six methods with **no callers**:
  `createPublishTask` / `createUpdateTask` / `createUnpublishTask` in both
  `publication.service.ts` and `publisher/publication.publisher.service.ts`.
  The controller and the Bull consumer call
  `publishPublicationById` / `unpublishPublicationById` directly.
- The only reader, `getJobById`, had **no callers**.
- The type stores only `publication` + `jobId`; the `startAt` / `endAt` /
  `organizationId` values the dead call sites passed are not fields of the
  entity, so they were never persisted.
- No spec covered any of the six methods or the provider.

Phase 1 (TASKS/223) therefore deleted the six methods and
`PublicationJobDatabaseProvider` (plus its module registration). No new rows
are written from that point on.

## Phase 2 — destructive migration

Do this in a release **after** phase 1 has run in production for at least one
deploy (so a rollback of phase 1 is still possible before the data is gone).

1. Take a Gel backup (`gel dump` or the managed backup) and verify a restore
   into a scratch instance.
2. Check for remaining rows and readers:
   ```sql
   select count(PublicationJob);
   select Publication { id } filter exists .jobs;
   ```
   If `jobs` is non-empty, export it before dropping.
3. Add the migration to `dbschema/migrations/` (generated against a running
   instance, not handwritten):
   - drop the `Publication.jobs` link/computed;
   - `drop type PublicationJob;`
4. Deploy the migration, then delete the `PublicationJob` block from
   `default.esdl` and the generated EdgeQL (`createJob`, `getJobById`) in the
   same PR that ships the migration, so the schema and the code stay in sync.
5. Remove the `PublicationJob` / `PublicationJobDatabaseProvider` names from
   `app.interfaces.ts` if the generator still emits them.

## Risks

- **Data loss**: the rows are unused, but they are the only history of
  pre-Bull scheduling. The backup in step 1 is the mitigation.
- **Rollback**: after the type is dropped, rolling back to a phase-1 image is
  safe (nothing reads the type); rolling back further is not — hence the
  one-release gap.
- **Generated EdgeQL**: `pnpm generate` rewrites `edgeql/`; the migration PR
  must commit the regenerated output together with the esdl change, or the
  build breaks on the stale query exports.
