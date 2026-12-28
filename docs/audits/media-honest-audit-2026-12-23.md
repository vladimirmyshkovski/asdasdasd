# Media Domain Honest Audit — 2026-12-23

> **Task:** #105 — production-readiness audit and hardening of
> `apps/backend/api-gateway/src/media/` (plus the shared
> `@kvads/minio-client-module` it depends on).
> **Method:** 15-section api-gateway checklist
> ([`SERVICE_READINESS.md`](../CHECKLISTS/SERVICE_READINESS.md)), grep +
> targeted reads. No prior audit existed for this domain.

---

## TL;DR

| Scope | Before PR 1 | After PR 1 (T1 fixes) | After PR 2 (hardening) | After T3 (TASKS/258) | Threshold | T1 open |
|---|---:|---:|---:|---:|---:|---:|
| `api-gateway/media` + MinIO presign | not audited | 74/100 | 86/100 | **92/100** | ≥85 + T1 clean | **0** (4 closed) |

Production-ready at **92/100** after TASKS/258. T1 blockers are closed in
PR 1; permission gates (`MediaUpload`/`MediaRead`), resolver e2e,
per-endpoint throttles and `media/AGENTS.md` landed in PR 2. TASKS/258 closed
the remaining §2/§7/§11/§12 gaps (error mapping, media metrics,
`MINIO_USE_SSL`). Remaining gaps are T3 below.

---

## T1 — blocking findings (all closed in PR 1)

| ID | Severity | Status | Finding | Fix |
|---|---|---|---|---|
| T1-M1 | CRITICAL | ✅ CLOSED | `MinioClientService.presignedPutObject/presignedGetObject` accepted `account` but ignored it. Any authenticated JWT could presign PUT/GET for any object key — cross-tenant read/write. | `MediaService` prefixes every key with the organization resolved by `PermissionGuard` (`req.organizationId`); the unused `account` parameter was removed from `MinioClientService` so it cannot silently reappear. |
| T1-M2 | HIGH | ✅ CLOSED | `MinioClientModule` shipped hardcoded default `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` values in source (also in docs). | Credentials are now required env vars; the module throws at boot when either is missing. Compose files and docs carry dev/test values explicitly. |
| T1-M3 | HIGH | ✅ CLOSED | Resolver passed caller-supplied `bucketName` / `objectName` straight to MinIO: arbitrary bucket access, path separators and traversal (`..`), unbounded key length. | `MediaService` validates `bucketName` against the `MINIO_BUCKET_NAME` allowlist (default `bucket`), validates `organizationId`, and restricts `objectName` (1..200 chars, no `/`, `\`, control chars, `.`/`..`). |
| T1-M4 | HIGH | ✅ CLOSED | Presigned URLs used `1000 * 60 * 5` as the MinIO expiry argument. MinIO expects **seconds**, so URLs lived 300 000 s (~3.5 days) instead of 5 minutes. | Expiry is configured by `MINIO_PRESIGNED_TTL_SECONDS` (integer 60..900, default 300) and passed in seconds; invalid values fail at boot. |

---

## `api-gateway/media` — §1-15 (after TASKS/258)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Type Safety | 8 | 8 | No `as any` / `@ts-ignore`. Named `MediaGqlContext` and typed `MediaService` request. |
| 2 | HTTP Infrastructure | 6 | 6 | GQL-only domain; global filters, correlation id and metrics apply. `getMediaServiceError()` maps MinIO/S3 error codes to HTTP (404/403/400/502) and preserves the original message. |
| 3 | Authorization | 12 | 12 | `GqlAuthGuard` + `PermissionGuard` + `@RequirePermission('MediaRead'/'MediaUpload')`; org resolved by `PermissionGuard`; keys tenant-prefixed. Permissions added to auth-service (`auth.esdl`, migrations `00026`/`00027`). |
| 4 | Rate Limiting | 5 | 5 | Global 100 req/60 s applies; both presign queries carry `@Throttle({ default: { limit: 20, ttl: 60_000 } })`, pinned by e2e metadata. |
| 5 | Security Headers | 6 | 5 | Global helmet + CORS allowlist + body limits. −1: direct PUT bypasses gateway body limits; bucket policy/CORS on MinIO is infra-side. |
| 6 | Input Validation | 8 | 6 | Bucket allowlist, tenant id and object name validation in `MediaService`. −2: MIME/size of direct PUT is client-enforced only (`presignedPutObject` cannot restrict it; `presignedPostPolicy` is a follow-up). |
| 7 | Error Handling | 7 | 7 | Global `AllExceptionsFilter` + Sentry capture; validation throws typed `BadRequest`/`Forbidden`; `MediaMetricsInterceptor` records `kvads_media_operations_total` and `kvads_media_operation_duration_seconds`; MinIO errors mapped via `getMediaServiceError()`. |
| 8 | API Documentation | 6 | 4 | GraphQL schema (`schema.gql`) is the contract; inputs are self-describing. −2: no field descriptions / no Swagger for GQL. |
| 9 | Testing | 10 | 9 | `MediaService` unit spec + `MinioClientService` TTL spec + 24 in-process resolver e2e tests (401/403, permission split, tenant isolation, validation, happy paths, throttle/permission metadata). −1: no full-stack test against real Gel auth + MinIO. |
| 10 | Dependencies | 4 | 4 | No new dependencies; existing `minio`/`nestjs-minio-client` reused. |
| 11 | Configuration | 5 | 5 | MinIO credentials fail fast; TTL validated 60..900; bucket allowlist via env; `MINIO_USE_SSL` boolean (default `false`, invalid fails boot); endpoint/port defaults for dev. |
| 12 | Architectural Patterns | 8 | 8 | Resolver → `MediaService` → shared `MinioClientService`; validation centralized; `PermissionGuard` resolves tenant; `media-error.helper.ts` owns domain error mapping. |
| 13 | Documentation | 4 | 4 | `media/AGENTS.md` (contract, env, guard matrix, test map) + `docs/auth/PERMISSIONS.md`, `MODULES.md`, `CONFIGURATION.md`, `PUBLICATIONS.md` updated. |
| 14 | Migration / BC | 6 | 5 | GraphQL input contract unchanged; keys move under `<organizationId>/` namespace. Legacy unprefixed objects are not served by the resolver (telegram-service uses its own unprefixed keys); no persisted media references exist. −1: no data migration for external bucket objects. |
| 15 | CI & Quality Gates | 5 | 4 | Lint, build, schema drift and e2e gates cover the gateway. −1: api-gateway unit specs are not run in the quality gate (repo-wide gap). |
| | **Total** | **100** | **92** | |

---

## What changed in PR 1

- `apps/backend/api-gateway/src/media/media.service.ts` — new service with
  bucket allowlist, tenant-scoped keys, object-name and organization-id
  validation.
- `apps/backend/api-gateway/src/media/media.resolver.ts` — `GqlAuthGuard` +
  `PermissionGuard`, delegates to `MediaService`, passes
  `req.organizationId`.
- `apps/backend/api-gateway/src/media/media.module.ts` — wires
  `MediaService` + `PermissionGuard`.
- `modules/minio-client-module/lib/minio-client.module.ts` — no hardcoded
  credentials; fail-fast when `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` are
  missing.
- `modules/minio-client-module/lib/minio-client.service.ts` — configurable
  `MINIO_PRESIGNED_TTL_SECONDS` (60..900 s, default 300) passed in seconds;
  removed the ignored `account` parameter.
- `apps/backend/telegram-service/src/channel/service/file.servise.ts` —
  call-site update for the removed `account` parameter.
- `apps/frontend/app/src/pages/media/presignedPutObject/[name].ts` — bucket
  from `MINIO_BUCKET_NAME` env (default `bucket`).
- `apps/frontend/app/src/components/media/PresignedGetObjectButton.astro` —
  local preview via `URL.createObjectURL(file)` instead of a hardcoded
  `http://127.0.0.1:9000/bucket/...` URL.
- `infra/{test,ci,local,development}` compose files — explicit MinIO env for
  api/telegram (and payment in local/development, which also imports
  `MinioClientModule`).
- Docs (`MODULES.md`, `CONFIGURATION.md`, `PUBLICATIONS.md`) — removed the
  old hardcoded credentials, documented the new env contract.

---

## What changed in PR 2

- `apps/backend/api-gateway/src/media/media.resolver.ts` —
  `@RequirePermission('MediaRead')` / `@RequirePermission('MediaUpload')`,
  per-endpoint `@Throttle` 20 req/60 s, named `MediaGqlContext`.
- `apps/backend/auth-service/dbschema/auth.esdl` — `MediaUpload`, `MediaRead`
  in the `Permission` enum; granted to Admin and Manager; migrations `00026`
  (enum) and `00027` (role functions + backfill of existing Owner/Admin/Manager
  roles); seeds updated.
- `apps/backend/api-gateway/test/media/media-resolver.e2e-spec.ts` — 24
  in-process resolver e2e tests: auth (401), permission split (403),
  cross-tenant key scoping via `X-Org-Id` / primary org, bucket/object
  validation, happy paths, permission + throttle metadata.
- `apps/backend/api-gateway/test/jest-e2e.config.ts` — map
  `@kvads/minio-client-module` to workspace source for in-process e2e.
- `apps/backend/api-gateway/src/media/AGENTS.md` — domain contract, env,
  guard/permission matrix, test map and anti-patterns.
- `docs/auth/PERMISSIONS.md` — 36 permissions, Media matrix, role mapping
  (also backfilled the stale TelegramBot* entries).
- `docs/PRODUCTION_READINESS.json` / `.md` — `media/` domain added at
  86/100, T1 closed, removed from untracked.

---

## What changed in TASKS/258 (T3 hardening, 2026-12-28)

- `modules/minio-client-module/lib/minio-client.module.ts` — reads
  `MINIO_USE_SSL` (`true`/`false`, default `false`); any other value throws at
  boot. Parser unit spec added.
- `apps/backend/api-gateway/src/media/media-error.helper.ts` — maps MinIO/S3
  error codes to HTTP exceptions (`NoSuchKey`/`NoSuchBucket` → 404,
  `AccessDenied` → 403, invalid args → 400, unknown → 502), preserves the
  original message; both presign calls in `MediaService` go through it.
- `apps/backend/api-gateway/src/common/prometheus/media-metrics.interceptor.ts`
  + `metrics.module.ts` — `kvads_media_operations_total` and
  `kvads_media_operation_duration_seconds` (`domain=media`,
  `action=create|read`, `result=success|error`) for the two presign fields.
- Unit specs for the parser, error helper, service mapping and interceptor;
  two resolver e2e tests for the mapped error path.
- Docs: `media/AGENTS.md`, `MODULES.md`, `CONFIGURATION.md`,
  `PUBLICATIONS.md`, `infra/local/.env.example`.

## Remaining gaps (T3, not blocking)

| Priority | Item | Scope |
|---|---|---|
| T3 | Single-use presigned URLs are not a MinIO feature; direct PUT MIME/size policy via `presignedPostPolicy` if required | api-gateway |
| T3 | Full-stack media e2e against real Gel auth + MinIO | tests |
