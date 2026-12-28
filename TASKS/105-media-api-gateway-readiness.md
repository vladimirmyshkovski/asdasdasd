# Task #105: media API Gateway production-readiness (audit + multi-PR plan)

**Status**: Done
**Branch**: `feature/105-media-api-gateway-readiness` (PR #315), `feature/105-media-api-gateway-readiness-pr2` (PR #316)
**Predecessors**: Task #96 (auth, ✅), Task #102 (cms, in progress)
**Sibling**: Task #102 / #103 / #104 — same checklist

---

## TL;DR

`apps/backend/api-gateway/src/media/` is at **—/100** (not audited). Audit + harden to **99/100**.

Currently: **5 src files** in api-gateway/media — smallest domain. Mostly GQL resolver for MinIO pre-signed URL upload/download.

```
apps/backend/api-gateway/src/media/
├── media.module.ts
├── media.resolver.ts
├── models/
│   ├── index.ts
│   └── pre-signed-url.model.ts
```

**File count suggests** — single resolver with 2-3 methods (generate pre-signed URL for upload + download, maybe a delete).

**Expected sub-PRs:**
1. Audit pass — `.omo/drafts/105-media-readiness-audit.md`
2. sub-PR 1: GQL auth wiring (probably already has `@UseGuards`)
3. sub-PR 2: PermissionGuard roll-out for delete ops
4. sub-PR 3: e2e tests (small — maybe 6-10 tests)
5. sub-PR 4: validation + error handling cleanup
6. sub-PR 5: AGENTS.md
7. Final: e2e green + PRODUCTION_READINESS.md update

---

## Background

**Media domain** is for upload/download of images and videos via MinIO (S3-compatible). User-facing: editorial team uploads cover art, media team uploads assets.

**Scoreboard:**
| Domain      | Score | Status        |
| ----------- | ----- | ------------- |
| `media/`    | —/100 | not audited   |

**Why this matters:** Upload endpoints are common DoS / quota exhaustion vectors. Pre-signed URLs should be short-lived, single-use, and have size limits enforced.

---

## Open Questions

1. **Pre-signed URL TTL** — what is current TTL? Is it configurable?
2. **Upload size enforcement** — does MinIO enforce a max object size?
3. **MIME type validation** — server-side content-type check, or trust client header?
4. **File scanning** — anti-virus scan before serving via pre-signed URL?

---

## Success Criteria

- [ ] 99/100 on api-gateway/src/media/
- [ ] Pre-signed URL TTL ≤ 15 min, single-use
- [ ] All sub-PRs merged via squash with conventional titles
- [ ] E2E tests (small domain, target: ~6-10 tests)
- [ ] `docs/PRODUCTION_READINESS.md` updated: `media/` → `99/100`

---

## Out of scope

- Audit log (TASKS/41)
- MinIO backend hardening (separate task)

---

## Related

- `apps/backend/api-gateway/src/media/` — domain to audit (5 files)
- `apps/backend/api-gateway/AGENTS.md` — mentions media
- `docs/PRODUCTION_READINESS.md` — scoreboard
- `TASKS/102-cms-api-gateway-readiness.md` — sibling

## Notes (2026-12-23)

**PR 1 merged** — #315 (`fix(media): #105 tenant-scope presigned URLs and harden MinIO config`, squash `dc81af137`):
- T1-M1 closed: `MediaService` prefixes keys with the org resolved by
  `PermissionGuard` (`<organizationId>/<objectName>`); unused `account` param
  removed from `MinioClientService`; telegram-service call-site updated.
- T1-M2 closed: hardcoded MinIO credentials removed; `MinioClientModule`
  fails fast without `MINIO_ACCESS_KEY`/`MINIO_SECRET_KEY`; compose env added.
- T1-M3 closed: bucket allowlist (`MINIO_BUCKET_NAME`), org id and object name
  validation (1..200, no separators/control chars/`.`/`..`).
- T1-M4 closed: `MINIO_PRESIGNED_TTL_SECONDS` (60..900, default 300) passed to
  MinIO in seconds (was 300000); validated at boot.
- Frontend preview uses `URL.createObjectURL`; `quality-gate.yml` generates the
  API schema with dummy MinIO env; docs/audit updated.

**PR 2 merged** — #316 (`feat(media): #105 add Media permissions, resolver e2e and readiness docs`, squash `96400b9c9`): permissions/e2e/readiness (branch
`feature/105-media-api-gateway-readiness-pr2`):
- `MediaUpload`/`MediaRead` in `auth.esdl` (migrations `00026`/`00027`,
  Admin/Manager + backfill), seeds updated, `auth.interfaces.ts`/`queries.d.ts`
  union updated.
- Resolver: `@RequirePermission` + 20/60 s `@Throttle` on both presign queries;
  24 in-process resolver e2e tests; `media/AGENTS.md`;
  `docs/auth/PERMISSIONS.md`; audit 86/100; `PRODUCTION_READINESS` JSON/MD.

Audit findings (before PR 1):
- **T1-M1** cross-tenant presigned URLs: `account` is passed to
  `MinioClientService` but ignored; any JWT can request PUT/GET on any
  `bucketName`/`objectName`.
- **T1-M2** hardcoded MinIO credentials defaults in
  `modules/minio-client-module/lib/minio-client.module.ts` (also affect
  telegram-service).
- **T1-M3** arbitrary bucket/object names with no validation (path traversal,
  cross-bucket access).
- T2: TTL hardcoded 5 min (needs env + max 15 min); resolver holds logic and
  uses an inline user type; no media service; no tests; no domain config;
  docs list old credentials.

Plan (single PR, small domain):
1. `media.service.ts`: validate bucket against `MINIO_BUCKET_NAME`, validate
   object name (non-empty, ≤200, no path separators/control chars/`.`/`..`),
   prefix key with the resolved organization id, delegate to MinIO.
2. `media.resolver.ts`: `GqlAuthGuard` + `PermissionGuard` (resolves
   `req.organizationId`), typed `JwtUserPayload`, delegate to `MediaService`.
3. `minio-client-module`: require `MINIO_ACCESS_KEY`/`MINIO_SECRET_KEY`, drop
   hardcoded defaults, env-driven `MINIO_PRESIGNED_TTL_SECONDS` (60..900 s).
   Add MINIO env vars to the test/ci/local/development compose api and
   telegram services.
4. Frontend upload preview: use `URL.createObjectURL(file)` instead of the
   hardcoded `http://127.0.0.1:9000/bucket/...` URL.
5. Unit spec for `MediaService`, resolver e2e (401, validation, tenant prefix,
   happy paths), audit doc, `PRODUCTION_READINESS` JSON/MD, docs.

Single-use presigned URLs are not a MinIO feature (T3 note); server-side MIME
and size checks are limited with direct PUT (client enforces 10 MB image only);
both recorded as T3.

**T3 follow-up (TASKS/258, 2026-12-28):** `MINIO_USE_SSL`, MinIO error mapping
and `kvads_media_*` metrics closed (86 → 92/100); single-use/`presignedPostPolicy`
and full-stack e2e remain T3.
