# Task #80: Add CMS service to local e2e test stack

**Status**: Done
**Branch**: `feature/77-cms-e2e-basics`
**PR**: #25 (squash-merged to develop as `fee94fc40fcd902242c7a36c2abb70eabeb1dfe`)
**Merged at**: 2026-06-24T06:31:37Z

> Note: PR #25 title uses `#77` (label loose by author).
> Actual tracking number is #80. The existing #77 task
> (ESLint centralization) is unrelated and remains in Backlog.
> The existing #79 task (Update dev types) is in progress on its own branch.

---

## Description

`pnpm test:e2e:local:teardown` previously ran only auth e2e tests
(5 suites, 15 tests). CMS service had no e2e coverage in the local
test stack, even though `apps/backend/cms-service` exists and PR #25's
parent commit had added test files to `apps/backend/api-gateway/test/cms/`.

PR #25 was closed without merging (twice — author reopened and re-closed)
because the test files alone weren't enough: the test stack also needed
to spin up cms-service as a 6th container.

## What was added

### Infra (`infra/test/`)

- `docker-compose.yml`: new `cms` service (6th) built from
  `infra/local/services/cms-service/Dockerfile.dev`. GEL_DSN points to
  `cms` database (separate from `auth`). `api-gateway` now also gets
  `CMS_SERVICE_URL=cms:4002` env var.
- `init-edgedb.sh`: creates `cms` database if missing, applies cms
  migrations from `/dbschema/cms` if not already applied. Idempotent
  for warm-stack reruns (checks `count(schema::Migration)` before
  running `gel migrate` for cms).

### Code (`apps/backend/api-gateway` + `apps/backend/cms-service`)

- `apps/backend/api-gateway/src/common/options/client.options.ts`:
  CMS gRPC clients read `process.env.CMS_SERVICE_URL` (was hardcoded
  `'localhost:4002'` — unreachable inside test container).
- api-gateway cms controllers + DTOs (`content`, `order`, `plan`,
  `publication`): small adjustments to match current cms-service schema.
- cms-service `dbqueries/plan/createPlan.edgeql` +
  `dbqueries/publication/createPublication.edgeql` +
  `edgeql/queries.{d.ts,js}`: regenerated from updated schema.
- cms-service `src/order/order.controller.ts` +
  `src/publication/publication.service.ts`: small fixes.
  `publishPublicationById` is commented out in e2e context because
  it requires `telegram-service` which isn't in the test stack.
- `libs/proto/.../createPublication.dto.ts` +
  `modules/common-module/{lib,dist}/options/client.options.{ts,d.ts,js}`:
  regenerated to stay in sync with source changes.

## Verification

`pnpm test:e2e:local:teardown`:
- **8 test suites pass** (4 auth: organization/team/invitation/customrole/app +
  4 cms: content/order/plan/publication)
- **25 tests pass, 4 skipped, 0 fail**
- Stack tears down cleanly (6 containers + network removed)

CI on PR #25:
- Quality Gate / Build: pass
- Quality Gate / Lint: pass
- Task Lifecycle Check (§2.5): pass

## Test stack composition (after task)

```
edgedb        :5656   (PostgreSQL + Gel database server)
redis         :6379   (caching + Bull queues)
init-edgedb           (one-shot: creates cms DB + applies migrations)
auth-service :4001
api-gateway  :3001 / :4000 (HTTP + gRPC client)
cms-service  :4002
```

## Cross-references

- Implementation plan: `.omo/plans/79-cms-e2e-task-status-update.md`
- Status commit: `chore(tasks): #80 mark task as Done in INDEX.md after merge to develop`
- Related task #78 (auth-gateway-alignment) learnings: `.omo/notepads/auth-gateway-alignment/learnings.md`
