# Task #189: cms-service deps, docs, observability (T2-6, T2-8)

**Status**: In progress (2026-12-09) — PR #233
**Branch**: `feature/189-cms-deps-audit`
**Source**: T2-6 and T2-8 in
[`docs/audits/cms-service-honest-audit-2026-12-09.md`](../docs/audits/cms-service-honest-audit-2026-12-09.md)

---

## Problem

1. Dead dependencies and wiring: `@kvads/novu-module`, `@kvads/posthog-module`,
   `@kvads/tgstat-module`, `@kvads/logger-module`, `@nestjs/cache-manager`,
   `cache-manager`; a registered but never-injected `ContentCacheProvider`;
   `@nestjs/cli@9` against Nest 11; `jest@27` against `ts-jest@29`; a dead
   `PUBLICATION_SERVICE_CLIENT_OPTIONS` pointing at `publbication.proto`.
2. Dead config: `src/common/configs/config.ts` parses the unused
   `MESSAGE_SERVICE_*` env into `NaN`; `options.url` is unused; `transport`
   export is unused.
3. 10 `console.log/error` calls in publication/order paths instead of the
   Nest logger.
4. Plan/content mutations never call `auditLog.recordAction` though
   `PlanCreate/PlanUpdate/PlanDelete/ContentCreate/ContentUpdate/ContentDelete`
   exist in `AuditAction`.
5. Docs are stale: `AGENTS.md` claims 212 files, Pexels, 6 proto files,
   "every RPC returns oneof"; `docs/services/CMS.md` still says Nest scheduler,
   Redis cache, "multi-tenancy later".
6. No proto backward-compatibility policy or per-domain gRPC examples;
   `README.md` is the Nest starter.

## Scope

1. **Deps** — remove the six unused packages and the dead cache provider +
   wiring; align `@nestjs/cli`/`@nestjs/schematics` to 11 and `jest`/
   `@types/jest` to 29; drop the dead `PUBLICATION_SERVICE_CLIENT_OPTIONS`
   entry.
2. **Config** — delete the unused `configs/` tree, `transport`, and
   `options.url`; the listen URL stays in `resolveGrpcUrl` (`CMS_SERVICE_*`
   with `MESSAGE_SERVICE_*` fallback and range validation).
3. **Logging** — replace `console.*` with the Nest `Logger` (or the service
   logger) in publication consumer/importer/service and order reaction.
4. **Audit log** — inject `AuditLogService` into `PlanService` and
   `ContentService`; record create/update/delete (+ restore as update) with
   `resourceType`, `resourceId`, and `metadata.organizationId`. Audit failures
   stay non-fatal.
5. **Docs** — rewrite `README.md` as a service guide (domains, RPC methods,
   env, health, tenant metadata, error contract, commands); update
   `AGENTS.md` counts/claims; refresh `docs/services/CMS.md` (Bull-only
   scheduling, no cache, tenant scoping done, health/env); add a proto BC
   policy (additive-only fields, reserve removed numbers, no enum renumber).
6. **Tests** — unit specs for plan/content audit calls; keep the existing 36
   cms specs green.

## Acceptance

- [ ] `pnpm install --ignore-scripts` updates the lockfile
- [ ] `pnpm --filter @kvads/cms-service test` — green (incl. audit specs)
- [ ] `pnpm --filter @kvads/cms-service exec tsc --noEmit` — 0 errors
- [ ] `pnpm --filter @kvads/cms-service build` — green
- [ ] `pnpm lint` — 0 errors
- [ ] `pnpm test:e2e:local:teardown` — full suite green
- [ ] `grep -rn "console\." apps/backend/cms-service/src` — only `main.ts`
  bootstrap failure
- [ ] `docs/DEPENDENCIES.md` records the removals/upgrades

## Not in this task

- F21 payment self-loop (`from == to`) — needs a product decision; document
  as a known limitation (#84 F21/#91).
- Splitting `publication.service.ts` / merging the two publish
  implementations (T3 refactor).
- TLS/mTLS for `:4002` (deployment concern).
