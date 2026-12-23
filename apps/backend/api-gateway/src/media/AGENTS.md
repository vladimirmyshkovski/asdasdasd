# AGENTS.md — api-gateway/src/media

## OVERVIEW

Media domain: two GraphQL queries that mint MinIO presigned URLs —
`presignedPutObject` (upload) and `presignedGetObject` (download/read).
No REST endpoints, no persisted media rows. Shared MinIO access lives in
`modules/minio-client-module`.

## STRUCTURE

```
media/
├── media.module.ts          # wires AuthModule, MinioClientModule, org gRPC client
├── media.resolver.ts        # GQL queries, guards, permissions, throttles
├── media.service.ts         # bucket allowlist, org/object validation, tenant key
├── media.service.spec.ts    # unit tests for validation + key scoping
├── models/                  # GQL inputs + PresignedUrl output
└── AGENTS.md                # this file
```

## CONTRACT

| Operation | GQL query | Permission | Key sent to MinIO |
|---|---|---|---|
| Upload | `presignedPutObject(input)` | `MediaUpload` | `<organizationId>/<objectName>` |
| Download | `presignedGetObject(input)` | `MediaRead` | `<organizationId>/<objectName>` |

- **Tenant scope:** the organization comes from `req.organizationId`, set by
  `PermissionGuard` (`X-Org-Id` header → JWT org claim → primary org). Clients
  cannot choose another tenant's key.
- **Bucket allowlist:** `input.bucketName` must equal `MINIO_BUCKET_NAME`
  (default `bucket`); anything else is rejected before MinIO is called.
- **Object name:** 1..200 chars, no `/`, `\`, control chars, and not `.`/`..`.
- **Organization id:** must match `^[A-Za-z0-9_-]{1,128}$`.
- **Permissions:** `MediaUpload`, `MediaRead` are defined in
  `apps/backend/auth-service/dbschema/auth.esdl` (migrations `00026`/`00027`);
  Owner is the sentinel, Admin and Manager hold both.
- **Rate limit:** both queries carry `@Throttle({ default: { limit: 20, ttl: 60_000 } })`
  on top of the global 100 req/60 s guard.

## CONFIG

Read by `MinioClientModule` / `MediaService` (see `docs/CONFIGURATION.md`):

- `MINIO_ENDPOINT` (default `127.0.0.1`), `MINIO_PORT` (default `9000`)
- `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY` — **required**, module fails fast at boot
- `MINIO_BUCKET_NAME` — allowlisted bucket (default `bucket`)
- `MINIO_PRESIGNED_TTL_SECONDS` — integer 60..900 seconds (default `300`),
  validated at boot and passed to MinIO in **seconds**

## WHERE TO LOOK

| Need | Look in |
|---|---|
| Permission gate / org resolution | `../auth/guards/permission.guard.ts`, `../auth/decorators/require-permission.decorator.ts` |
| Presign TTL + MinIO client | `modules/minio-client-module/lib/minio-client.service.ts` |
| Resolver e2e (401/403/tenant/validation/happy + metadata) | `test/media/media-resolver.e2e-spec.ts` |
| Unit tests | `src/media/media.service.spec.ts`, `modules/minio-client-module/lib/minio-client.service.spec.ts` |
| Permission enum + roles | `apps/backend/auth-service/dbschema/auth.esdl`, `docs/auth/PERMISSIONS.md` |
| Audit | `docs/audits/media-honest-audit-2026-12-23.md` |

## ANTI-PATTERNS

1. Don't pass caller-supplied `objectName`/`bucketName` straight to MinIO —
   always go through `MediaService` (tenant prefix + allowlist).
2. Don't remove `GqlAuthGuard`/`PermissionGuard` or `@RequirePermission` from
   either query.
3. Don't hardcode MinIO credentials or TTL in source; use the env vars above.
4. Don't add a bucket to the allowlist in code — `MINIO_BUCKET_NAME` is the
   single source of truth.
5. Don't change the `<organizationId>/` key prefix without a migration note:
   objects uploaded by the old unprefixed flow (and telegram-service's own
   keys) are not reachable through these queries.

## NOTES / T3

- MinIO presigned URLs are not single-use; TTL is the only expiry control.
- Direct PUT bypasses gateway body limits; MIME/size is enforced client-side
  (images ≤10 MB) and a `presignedPostPolicy` is a future follow-up.
- `useSSL` is currently hardcoded `false`; `MINIO_USE_SSL` is a follow-up.
- MinIO SDK errors are not mapped to domain errors yet; global filter handles
  them and Sentry captures them.
