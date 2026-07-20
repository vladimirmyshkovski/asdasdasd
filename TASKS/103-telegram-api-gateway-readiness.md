# Task #103: telegram API Gateway production-readiness (audit + multi-PR plan)

**Status**: 🟡 Backlog — waiting on Task #102 (cms) for audit template + Tooling
**Branch**: TBD (`feature/103-telegram-api-gateway-readiness` from `develop`)
**Predecessors**: Task #96 (auth, ✅ 99/100), Task #102 (cms, in progress 51/100 → 99/100), Task #93 (cms-api-gateway-readiness, ✅ done)
**Reference**: [`.omo/drafts/97-cms-api-gateway-readiness-audit.md`](../../.omo/drafts/97-cms-api-gateway-readiness-audit.md) — same audit template after cms completes

**Sibling**: Task #102 — same checklist (`docs/CHECKLISTS/SERVICE_READINESS.md`), applied to `apps/backend/api-gateway/src/telegram/`.

---

## TL;DR

`apps/backend/api-gateway/src/telegram/` is at **—/100** (not audited). Audit + harden to **99/100** matching auth.

Currently: 11 src files in api-gateway/telegram (resolver-only, no REST controller — unlike cms which got REST in #62/#63/#81).

**Expected sub-PRs:**
1. Audit pass — produce `.omo/drafts/103-telegram-readiness-audit.md` (15-section checklist)
2. sub-PR 1: AUTH wiring if GQL endpoints missing `@UseGuards(GqlAuthGuard, PermissionGuard)`
3. sub-PR 2: PermissionGuard roll-out for sensitive ops
4. sub-PR 3: e2e tests
5. sub-PR 4: validation hardening (`@ApiProperty`, `@Body()` on GET cleanup, DTOs)
6. sub-PR 5: error handling + console.log removal
7. sub-PR 6: AGENTS.md
8. Final: e2e green + update PRODUCTION_READINESS.md

---

## Background

`docs/PRODUCTION_READINESS.md` Scoreboard:
| Domain         | Score | Status              |
| -------------- | ----- | ------------------- |
| `auth/`        | 99/100 | ✅ production-ready |
| `cms/`         | —/100 (target 99) | in progress #102 |
| `telegram/`    | —/100 | not audited         |
| `billing/`     | —/100 | WIP #104            |
| `media/`       | —/100 | not audited #105    |
| `payment/`     | —/100 | abandoned (replaced by billing) |

**Why this matters:** Telegram is the platform on which the entire editorial workflow runs (publication channels, message ingestion, bot flows). Largest backend service (186 src files per cms-service-AGENTS.md), so api-gateway side likely has GQL coverage of: channel CRUD, app CRUD, bot CRUD, auth flows.

**Open questions** (block before audit):
1. Does telegram use REST controllers or only GQL resolvers?
2. Permission model already defined (OrgXxx permissions cover channels)? Check `src/auth/permissions/` or `src/auth/account/account.permission.ts`.
3. Are there Telegram-Bot-specific endpoints that need separate rate limiting (webhook rate)?

---

## Success Criteria

- [ ] 99/100 on api-gateway/src/telegram/ per `docs/CHECKLISTS/SERVICE_READINESS.md`
- [ ] All sub-PRs merged via squash with conventional titles
- [ ] E2E tests added (target: ~10-15 new tests based on telegram scope)
- [ ] `docs/PRODUCTION_READINESS.md` updated: `telegram/` → `99/100` with date
- [ ] `TASKS/INDEX.md`: #103 moved to Done

---

## Conventions (same as Task #96 / #102)

- Commit: `<type>(<scope>): #103 {title}`
- PR body: `chat-confirm: ✅` + Summary + Scope + Verification (per §8 Done Criteria)
- Squash merge with conventional title
- Branch per sub-PR from `feature/103-telegram-api-gateway-readiness`

---

## Out of scope

- Audit log implementation (TASKS/41 — separate task)
- Backend service audit (cms-service-side is separate task — create `gRPC-service-readiness-checklist` first)

---

## Related

- `apps/backend/api-gateway/src/telegram/` — domain to audit
- `apps/backend/telegram-service/AGENTS.md` — backend service context (186 src files)
- `docs/PRODUCTION_READINESS.md` — scoreboard to update
- `TASKS/96-auth-api-gateway-production-readiness.md` — reference implementation
- `TASKS/102-cms-api-gateway-readiness.md` — sibling (uses same template)
