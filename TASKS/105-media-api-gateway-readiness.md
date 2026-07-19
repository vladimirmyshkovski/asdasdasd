# Task #105: media API Gateway production-readiness (audit + multi-PR plan)

**Status**: 🟡 Backlog — not yet audited
**Branch**: TBD (`feature/105-media-api-gateway-readiness` from `develop`)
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
