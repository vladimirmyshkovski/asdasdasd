# Media Domain Honest Audit — 2026-12-23

> **Task:** #105 — production-readiness audit and hardening of
> `apps/backend/api-gateway/src/media/` (plus the shared
> `@kvads/minio-client-module` it depends on).
> **Method:** 15-section api-gateway checklist
> ([`SERVICE_READINESS.md`](../CHECKLISTS/SERVICE_READINESS.md)), grep +
> targeted reads. No prior audit existed for this domain.

---

## TL;DR

| Scope | Before PR 1 | After PR 1 (T1 fixes) | Threshold | T1 open |
|---|---:|---:|---:|---:|
| `api-gateway/media` + MinIO presign | not audited | **74/100** | ≥85 + T1 clean | **0** (4 closed) |

T1 blockers are closed in PR 1 (#105). The domain is **not yet
production-ready**: permission gates (`Media*`), resolver e2e coverage,
per-endpoint throttling and `media/AGENTS.md` land in PR 2.

---

## T1 — blocking findings (all closed in PR 1)

| ID | Severity | Status | Finding | Fix |
|---|---|---|---|---|
| T1-M1 | CRITICAL | ✅ CLOSED | `MinioClientService.presignedPutObject/presignedGetObject` accepted `account` but ignored it. Any authenticated JWT could presign PUT/GET for any object key — cross-tenant read/write. | `MediaService` prefixes every key with the organization resolved by `PermissionGuard` (`req.organizationId`); the unused `account` parameter was removed from `MinioClientService` so it cannot silently reappear. |
| T1-M2 | HIGH | ✅ CLOSED | `MinioClientModule` shipped hardcoded default `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` values in source (also in docs). | Credentials are now required env vars; the module throws at boot when either is missing. Compose files and docs carry dev/test values explicitly. |
| T1-M3 | HIGH | ✅ CLOSED | Resolver passed caller-supplied `bucketName` / `objectName` straight to MinIO: arbitrary bucket access, path separators and traversal (`..`), unbounded key length. | `MediaService` validates `bucketName` against the `MINIO_BUCKET_NAME` allowlist (default `bucket`), validates `organizationId`, and restricts `objectName` (1..200 chars, no `/`, `\`, control chars, `.`/`..`). |
| T1-M4 | HIGH | ✅ CLOSED | Presigned URLs used `1000 * 60 * 5` as the MinIO expiry argument. MinIO expects **seconds**, so URLs lived 300 000 s (~3.5 days) instead of 5 minutes. | Expiry is configured by `MINIO_PRESIGNED_TTL_SECONDS` (integer 60..900, default 300) and passed in seconds; invalid values fail at boot. |

---

## `api-gateway/media` — §1-15 (after PR 1)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Type Safety | 8 | 7 | No `as any` / `@ts-ignore`. Typed resolver context and `MediaService` request; −1: context type is inline like cms resolvers. |
| 2 | HTTP Infrastructure | 6 | 4 | GQL-only domain; global filters, correlation id and metrics apply. −2: MinIO SDK errors have no domain mapping helper. |
| 3 | Authorization | 12 | 8 | `GqlAuthGuard` + `PermissionGuard` resolve the organization; keys are tenant-prefixed. −4: no `Media*` permissions yet (PR 2). |
| 4 | Rate Limiting | 5 | 3 | Global 100 req/60 s applies. −2: no per-endpoint throttle on presign endpoints (PR 2). |
| 5 | Security Headers | 6 | 5 | Global helmet + CORS allowlist + body limits. −1: direct PUT bypasses gateway body limits; bucket policy/CORS on MinIO is infra-side. |
| 6 | Input Validation | 8 | 6 | Bucket allowlist, tenant id and object name validation in `MediaService`. −2: MIME/size of direct PUT is client-enforced only (`presignedPutObject` cannot restrict it; `presignedPostPolicy` is a follow-up). |
| 7 | Error Handling | 7 | 5 | Global `AllExceptionsFilter` + Sentry capture; validation throws typed `BadRequest`/`Forbidden`. −2: no media metrics; MinIO errors are unmapped. |
| 8 | API Documentation | 6 | 4 | GraphQL schema (`schema.gql`) is the contract; inputs are self-describing. −2: no field descriptions / no Swagger for GQL. |
| 9 | Testing | 10 | 5 | `MediaService` unit spec (tenant prefix, allowlist, invalid names/org ids) and `MinioClientService` TTL spec. −5: resolver e2e (401/403/tenant isolation/validation/happy) lands in PR 2. |
| 10 | Dependencies | 4 | 4 | No new dependencies; existing `minio`/`nestjs-minio-client` reused. |
| 11 | Configuration | 5 | 4 | MinIO credentials fail fast; TTL validated 60..900; bucket allowlist via env; endpoint/port defaults for dev. −1: `useSSL` remains hardcoded `false`. |
| 12 | Architectural Patterns | 8 | 7 | Resolver → `MediaService` → shared `MinioClientService`; validation centralized; `PermissionGuard` resolves tenant. −1: no media-specific error helper. |
| 13 | Documentation | 4 | 3 | MinIO docs/config docs updated; −1: `media/AGENTS.md` lands in PR 2. |
| 14 | Migration / BC | 6 | 5 | GraphQL input contract unchanged; keys move under `<organizationId>/` namespace. Legacy unprefixed objects are not served by the resolver (telegram-service uses its own unprefixed keys); no persisted media references exist. −1: no migration note for external bucket objects. |
| 15 | CI & Quality Gates | 5 | 4 | Lint, build, schema drift and e2e gates cover the gateway. −1: api-gateway unit specs are not run in the quality gate (repo-wide gap). |
| | **Total** | **100** | **74** | |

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

## Remaining gaps (PR 2)

| Priority | Item | Scope |
|---|---|---|
| T2 | `MediaPutObject` / `MediaGetObject` (or `MediaUpload`/`MediaRead`) permissions + auth-service Gel migration, `@RequirePermission` on both queries | auth-service + gateway |
| T2 | Resolver e2e: 401, 403, cross-tenant isolation, bucket/object validation negatives, happy paths (in-process like billing resolver e2e) | api-gateway tests |
| T2 | Per-endpoint throttle on presign queries | api-gateway |
| T2 | `media/AGENTS.md` (contract, env, guard matrix, test map) | docs |
| T3 | Single-use presigned URLs are not a MinIO feature; direct PUT MIME/size policy via `presignedPostPolicy` if required | api-gateway |
| T3 | `MINIO_USE_SSL` env instead of hardcoded `false` | minio-client-module |
| T3 | Media-specific error mapping / metrics | api-gateway |
