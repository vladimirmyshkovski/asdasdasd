# Task #258: media T3 hardening — MINIO_USE_SSL, error mapping, metrics

**Status**: In Progress
**Branch**: `feature/258-media-t3-hardening`
**Source**: remaining T3 items from TASKS/105 (media 86/100).

---

## Problem

`docs/audits/media-honest-audit-2026-12-23.md` left two small T3 gaps on
the media domain:

- §11: `MinioClientModule` hardcodes `useSSL: false`; `MINIO_USE_SSL` env is
  not read and invalid values cannot fail fast.
- §2/§7/§12: MinIO SDK errors are not mapped to domain HTTP exceptions and
  the media domain emits no Prometheus metrics (`kvads_media_*`).

Two other T3 items (single-use URLs / `presignedPostPolicy`,
full-stack media e2e against real Gel auth + MinIO) stay out of scope.

## Plan

1. `minio-client-module`: read `MINIO_USE_SSL` (`true`/`false`, default
   `false`, invalid value fails at boot), unit-test the parser.
2. `api-gateway/src/media/media-error.helper.ts`: map MinIO/S3 error codes
   (`NoSuchKey` → 404, `AccessDenied` → 403, invalid args → 400, anything
   else → 502), wrap both presign calls in `MediaService`, preserve the
   original message.
3. `MediaMetricsInterceptor`: `kvads_media_operations_total` +
   `kvads_media_operation_duration_seconds` (`domain=media`, `action`,
   `result`), registered in `MetricsModule`; only the two presign fields
   are counted.
4. Unit specs for the parser, helper, service mapping and interceptor;
   one resolver e2e test for the mapped error path.
5. Update `media/AGENTS.md`, `docs/modules/MODULES.md`,
   `docs/CONFIGURATION.md`, audit doc, readiness JSON/MD, and close the
   two T3 entries.

## Done criteria

- `MINIO_USE_SSL` configures the MinIO client; invalid values fail boot.
- Presign errors are mapped by `getMediaServiceError()`; media metrics are
  exposed on `/metrics`.
- `pnpm lint`, `pnpm build:sequential`, api-gateway unit + media e2e green.
- Audit/readiness updated; task closed in `develop`.
