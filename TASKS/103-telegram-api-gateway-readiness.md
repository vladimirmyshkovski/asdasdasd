# Task #103: telegram production-readiness (audit + multi-PR plan)

**Status**: 🟡 In Progress — audit started 2026-08-26
**Branch**: `feature/103-telegram-readiness-audit` from `develop`
**Audit doc**: `docs/audits/telegram-honest-audit-2026-08-26.md` (in progress)
**Predecessors**: Task #96 (auth, ✅ 99/100), Task #102 (cms, ✅ 88/100 Done)
**Reference**: [`docs/telegram/ARCHITECTURE_CONCERNS.md`](../../docs/telegram/ARCHITECTURE_CONCERNS.md) — **READ BEFORE STARTING**. 3 forward-looking design concerns captured 2026-08-26.

**Sibling**: Task #102 (cms) — uses same `docs/CHECKLISTS/SERVICE_READINESS.md` rubric for api-gateway domain; adds gRPC-side audit for the backend service.

---

## ⚠️ Scope expansion (2026-08-26)

Original task (pre-2026-08-26): audit `apps/backend/api-gateway/src/telegram/` only.

**Expanded scope** per ARCHITECTURE_CONCERNS.md concern #3 (Bidirectional Telegram ↔ CMS): audit **both** scopes:

| Scope | Files | Rubric |
|-------|-------|--------|
| `apps/backend/api-gateway/src/telegram/` | 45 src files | `docs/CHECKLISTS/SERVICE_READINESS.md` (15 sections, 100pt) |
| `apps/backend/telegram-service/` | 129 src files | `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` (gRPC service variant) |

Both audits share the same audit doc (`docs/audits/telegram-honest-audit-2026-08-26.md`) and the same T1/T2/T3 tier framework.

`docs/PRODUCTION_READINESS.json` will receive TWO new entries:
- `domains.telegram-gateway` (api-gateway side)
- `domains.telegram-service` (backend service side)

---

## TL;DR

Both scopes are at **0/100 (not audited)**. Cold start.

**api-gateway/telegram**: 45 src files. Currently resolver-only (no REST controller per `apps/backend/api-gateway/AGENTS.md`). 5 sub-domains: app, auth, bot, channel, post. Channel is largest (12+ resolvers).

**telegram-service**: 129 src files (per AGENTS.md). gRPC microservice :4003. 5 proto domains (app, channel, post, bot, auth). Imports `@kvads/tgstat-module` + `@kvads/pexels-module`. Bull/Redis queue. Grammy (bot). `telegram` (MTProto user client). **Bidirectional gRPC coupling with cms-service** — see concern #3.

**Architecture concerns blocking deep audit** (do NOT scope-creep — document gaps, do not solve):
1. **Endpoint taxonomy** — proxy MTProto vs our-own DB. No convention. Audit will inventory.
2. **E2e seed infrastructure** — sessionString + IP binding + proxy seed. Missing entirely. Audit catalogs gap.
3. **Bidirectional CMS coupling** — gRPC contract diagram needed. Audit maps calls.

These become **follow-up tasks** (not in this audit scope).

---

## Expected sub-PRs

After audit completes, hardening work will follow cms #102 pattern (atomic sub-PRs, each ≤200 LOC delta):

1. **Audit pass** — this PR (audit doc + scoreboard entries + TASKS/INDEX Done).
2. **sub-PR 1**: AUTH wiring if GQL endpoints missing `@UseGuards(GqlAuthGuard, PermissionGuard)`.
3. **sub-PR 2**: PermissionGuard roll-out for sensitive ops (channel CRUD, post creation).
4. **sub-PR 3**: e2e tests for api-gateway/telegram (api-gateway scope only — telegram-service e2e needs concern #2 resolved first).
5. **sub-PR 4**: validation hardening (`@ApiProperty`, DTOs).
6. **sub-PR 5**: error handling + console.log removal.
7. **sub-PR 6**: gRPC client audit for api-gateway (parseGRPCResponse adoption, similar to #109).
8. **sub-PR 7**: AGENTS.md update for both scopes if gaps.
9. **Final**: e2e green + scoreboard sync.

---

## Success Criteria

- [ ] Audit doc produced: `docs/audits/telegram-honest-audit-2026-08-26.md`
- [ ] `docs/PRODUCTION_READINESS.json` updated with 2 entries: `telegram-gateway`, `telegram-service`
- [ ] T1 blockers identified (severity + location + proposed fix)
- [ ] T3 backlog populated (deferred hardening)
- [ ] Both scope scores ≥85 (or document gap with sub-PR plan)
- [ ] E2E baseline preserved (140/5/0 via `pnpm test:e2e:local:teardown`)
- [ ] `TASKS/INDEX.md` — #103 moved to Done with audit link

---

## Conventions

- Commit: `<type>(<scope>): #103 {title}`
- PR body: `chat-confirm: ✅` + Summary + Scope + Verification (per `docs/VALIDATION.md` §8)
- Squash merge with conventional title
- Branch per sub-PR from `feature/103-telegram-readiness-audit`
- TASKS/103 file updates go directly on `develop` (per AGENTS.md git workflow)
- Audit work (docs/audits/, PRODUCTION_READINESS.json) goes on the feature branch

---

## Out of scope

- **Endpoint taxonomy design** (concern #1) — needs separate RFC + user decision.
- **E2e seed infrastructure** (concern #2) — needs research task; owner has never done this.
- **CMS ↔ Telegram contract design** (concern #3) — needs separate analysis task.
- **CMS-side audit** of the bidirectional calls — that's part of #102 cms re-audit or new task.
- **Audit log** (TASKS/41 — separate, already Done for telegram-service via PR #150).

---

## Related

- `apps/backend/api-gateway/src/telegram/` — api-gateway scope
- `apps/backend/telegram-service/` — backend service scope
- `apps/backend/telegram-service/AGENTS.md` — backend service reference
- `apps/backend/api-gateway/AGENTS.md` — api-gateway reference
- `docs/telegram/ARCHITECTURE_CONCERNS.md` — **READ BEFORE STARTING**
- `docs/CHECKLISTS/SERVICE_READINESS.md` — api-gateway rubric (15 sections, 100pt)
- `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` — gRPC service rubric
- `docs/PRODUCTION_READINESS.md` — scoreboard (mirror of JSON)
- `docs/PRODUCTION_READINESS.json` — machine-readable scoreboard
- `docs/services/TELEGRAM.md` — service overview
- `modules/proxy-client-module/AGENTS.md` — proxy module (concern #2 dependency)
- `TASKS/96-auth-api-gateway-production-readiness.md` — reference implementation
- `TASKS/102-cms-api-gateway-readiness.md` — sibling
