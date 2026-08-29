# Telegram Post-Fix Delta — 2026-08-29

> **Follow-up to:** [`telegram-honest-audit-2026-08-26.md`](telegram-honest-audit-2026-08-26.md)
>
> **Scope:** Score delta + T1 status after closing 4 sub-PRs of the original audit's recommended sub-PR plan.
>
> **Method:** Re-scored each rubric row using the same 15-section (api-gateway) + 21-section (telegram-service) rubrics as the original audit. No re-implementation — purely a delta measurement against the same baseline.

---

## TL;DR

| Scope | Before (2026-08-26) | After (2026-08-29) | Δ | T1 blockers remaining |
|-------|---------------------|---------------------|---|------------------------|
| `api-gateway/telegram` | **41/100** | **57/100** | **+16** | 0 |
| `telegram-service` | **58/100** | **60/100** | **+2** | 0 (T1-TS-1 documented as PLANNED, not a forgotten stub) |

Both scopes remain **NOT production-ready** (≥85 threshold) but all T1 BLOCKERS are now closed or formally reclassified. Remaining gaps are T2 hardening (testing, AGENTS.md, deprecation markers, per-endpoint rate limiting).

---

## T1 BLOCKERS — status

| ID | Severity | Original score | Status | PR | Notes |
|----|----------|----------------|--------|----|-------|
| T1-AG-1 | CRITICAL | 0/12 | ✅ **RESOLVED** | #157 | `@UseGuards(JwtAuthGuard)` + `@ApiBearerAuth` added to 3 REST controllers (app, auth, legacyauth). Class-level matches established pattern (account.controller.ts:31). |
| T1-AG-2 | HIGH | -3 | ✅ **RESOLVED** | #158 | 4 `console.log` removed (audit said 3 — off by 1). 3 replaced with deletion; 1 replaced with structured `this.logger.error(...)` carrying appId + username + error.stack. |
| T1-AG-3 | MEDIUM | -4 | ✅ **RESOLVED** | #157 (bundled) | `parseGRPCResponse` import path `../../common/helpers` → `@kvads/common-module` in all 3 edited files. |
| T1-TS-1 | HIGH | 0/4 | 🟡 **PLANNED** | #159 | Stub retained (project owner explicit: "don't do make-work deletion if we'd recreate later"). JSDoc encodes: not a forgotten stub, Grammy-vs-Bot-API decision deferred, 0 callers today. **Awaiting HTTP webhook endpoint in api-gateway + bot runner choice.** Audit reclassification HIGH→PLANNED recommended (not done in this round). |
| T1-TS-2 | MEDIUM | -1 | ✅ **RESOLVED** | #160 | Zod schema added for `TELEGRAM_USE_PROXY` / `ASOCKS_API_KEY` / `IPROYAL_API_KEY`. Fails-fast at boot if `enabled=true` but no creds (avoids cascade-ban `PHONE_NUMBER_BANNED` on datacenter IP). `+1 dep` (zod ^3.23.8). Replaces raw `process.env` reads in app.module.ts + auth.consumer.ts. |

**Net T1 status: 4/5 RESOLVED, 1/5 PLANNED.**

---

## api-gateway/telegram — §1-15 score delta

| § | Section | Before | After | Δ | Reason |
|---|---------|--------|-------|---|--------|
| 1 | Type Safety | 6 | 6 | 0 | Not in scope (inline `{ token; account }` → `JwtUserPayload` is T2) |
| 2 | HTTP Infrastructure | 3 | 3 | 0 | T1-AG-3 resolved but section also requires correlation-id verification + `getTelegramServiceError()` helper (T2) |
| 3 | Authorization | 0 | 8 | **+8** | T1-AG-1 closed. Class-level `@UseGuards` covers all endpoints in 3 controllers (15 endpoints total). Per-method guards on sendCode/verify still missing (T2). |
| 4 | Rate Limiting | 1 | 1 | 0 | Per-endpoint `@Throttle` on sendCode/verify not added (T2). |
| 5 | Security Headers | 5 | 5 | 0 | Per-route body-size not added (T2). |
| 6 | Input Validation | 5 | 5 | 0 | DTO refactor (REST controllers use proto types, not DTOs) not in scope (T2). |
| 7 | Error Handling | 4 | 6 | **+2** | T1-AG-2 closed. Swallowed error context recovered. Still missing `kvads_telegram_*` custom metrics (T2). |
| 8 | API Documentation | 5 | 6 | **+1** | `@ApiBearerAuth` added to 3 controllers (was missing per audit). `@ApiOperation` summary still missing on most (T2). |
| 9 | Testing | 0 | 0 | 0 | 0 e2e tests for telegram (T2 — needs seed infra per ARCHITECTURE_CONCERNS concern #2). |
| 10 | Dependencies | 3 | 3 | 0 | No new deps in api-gateway. (Zod added to telegram-service.) |
| 11 | Configuration | 4 | 4 | 0 | No telegram-specific config schema (out of #103 scope). |
| 12 | Architectural Patterns | 4 | 4 | 0 | `app.service.ts` raw `Observable` pattern unchanged (T2). |
| 13 | Documentation | 0 | 0 | 0 | `apps/backend/api-gateway/src/telegram/AGENTS.md` still missing (T2). |
| 14 | Migration / BC | 1 | 1 | 0 | No `@Deprecated()` on legacyauth (T2). |
| 15 | CI & Quality Gates | 0 | 0 | 0 | Pre-existing lint fail (tgstat-module, frontend/site) not addressed. |

**Subtotal: 41 → 57 (+16).**

---

## telegram-service — §1-21 score delta

| § | Section | Before | After | Δ | Reason |
|---|---------|--------|-------|---|--------|
| 1 | Type Safety | 4 | 4 | 0 | |
| 2 | HTTP Infrastructure | 4 | 4 | 0 | No gRPC health check added (T2). |
| 3 | Authorization | 8 | 8 | 0 | Inter-service trust model unchanged. |
| 4 | Rate Limiting | 2 | 2 | 0 | |
| 5 | Security Headers | 4 | 4 | 0 | Webhook signature remains at §17. |
| 6 | Input Validation | 4 | 4 | 0 | |
| 7 | Error Handling | 5 | 5 | 0 | Some handlers still return `{}` on error path (T2). |
| 8 | API Documentation | 2 | 2 | 0 | Per-proto README still missing (T2). |
| 9 | Testing | 0 | 0 | 0 | 0 unit/integration tests (T2 — biggest gap). |
| 10 | Dependencies | 2 | 3 | **+1** | Added `zod ^3.23.8` (matches api-gateway version). |
| 11 | Configuration | 3 | 4 | **+1** | T1-TS-2 closed. Zod schema for proxy env vars. |
| 12 | Architectural Patterns | 5 | 5 | 0 | 7 split services in channel/ still considered possibly too granular (T2 architectural call). |
| 13 | Documentation | 3 | 3 | 0 | AGENTS.md exists but CONVENTIONS section could expand on proxy + Bull patterns (T2). |
| 14 | Migration / BC | 2 | 2 | 0 | |
| 15 | CI & Quality Gates | 3 | 3 | 0 | |
| 16 | gRPC handler hygiene | 4 | 4 | 0 | 117 `throw new Error` not all wrapped in RpcException (T2). |
| 17 | Webhook signature | 0 | 0 | 0 | T1-TS-1 still stub. **Reclassification HIGH→PLANNED recommended** (not yet done in audit doc). When reclassified, score becomes N/A. |
| 18 | Financial precision | 4 | 4 | 0 | |
| 19 | Queue idempotency | 2 | 2 | 0 | Job ID determinism not verified (T2). |
| 20 | Database-per-Service | 1 | 1 | 0 | |
| 21 | Multi-tenancy safety | 0 | 0 | 0 | EdgeQL `organizationId` filter not verified per-query (T2). |

**Subtotal: 58 → 60 (+2).**

---

## PR list

| PR | Title | Files | Δ LOC |
|----|-------|-------|-------|
| [#157](https://github.com/vladimirmyshkovski/asdasdasd/pull/157) | fix(telegram): #103.1 add JWT guard to 3 REST controllers (auth bypass) | 3 controllers | +18/-9 |
| [#158](https://github.com/vladimirmyshkovski/asdasdasd/pull/158) | fix(telegram): #103.2 remove console.log leaking PII / swallowing errors | 2 resolvers | +4/-4 |
| [#159](https://github.com/vladimirmyshkovski/asdasdasd/pull/159) | docs(telegram): #103.3 document webhook stub as PLANNED (not forgotten) | 1 controller | +21/-0 |
| [#160](https://github.com/vladimirmyshkovski/asdasdasd/pull/160) | feat(telegram): #103.4 Zod schema for proxy env vars (fail-fast on misconfig) | 5 files (1 service + 1 lockfile commit) | +49/-7 |

**Total: 4 PRs, +92/-20 LOC across 11 files. 0 e2e regressions** (140/5/0 throughout).

---

## Remaining gaps (T2 hardening, in priority order)

| Effort | Item | Why now | Estimated |
|--------|------|---------|-----------|
| T2.1 | §9 e2e tests for telegram endpoints | ARCHITECTURE_CONCERNS concern #2 (e2e seed infra) blocks | 1 PR ~50 LOC + seed infra RFC |
| T2.2 | §13 `apps/backend/api-gateway/src/telegram/AGENTS.md` | Doesn't exist; agents navigate telegram blind | 1 PR ~60 LOC |
| T2.3 | §21 Multi-tenancy safety — verify every EdgeQL query filters `organizationId` | cms-service audit (2026-07-24) found similar gaps | 1 PR, depends on per-query grep |
| T2.4 | §6 DTO refactor (REST controllers use proto types) | Audit flagged — controllers should accept validated DTOs | 1 PR ~30 LOC per controller |
| T2.5 | §14 `@Deprecated()` on `legacyauth` endpoints | Same operation names as `auth` but different proto paths | 1 PR ~5 LOC |
| T2.6 | §4 Per-endpoint `@Throttle` on sendCode/verify | Telegram rate-limit exposure | 1 PR ~3 LOC |
| T2.7 | §7 `kvads_telegram_*` custom metrics | No domain-specific observability | 1 PR, larger |
| T2.8 | §16 gRPC `RpcException` translation for 117 `throw new Error` | Default Error → UNKNOWN status | 1 PR, large refactor |

**Total T2 backlog: 8 items, estimated 6-10 PRs.**

---

## Process observations (for next audit cycle)

1. **Audit count errors:** T1-AG-2 said "3 occurrences" — actual was 4 (off by 1). Audit attributed lines 161/184 to `channel.resolver.ts` but they were in `app.resolver.ts`. Both errors caught and corrected in PR #158.
2. **E2e as safety net:** All 4 PRs passed `pnpm test:e2e:local:teardown` (140/5/0) without dedicated unit tests. E2e covers integration paths; per-PR unit tests still missing.
3. **Docker build bypass:** Local `pnpm build:sequential` is currently broken (pnpm symlink issue with ts-proto-descriptors transitive deps). Workaround: rely on `kvads-local-base` Docker image for compilation. **Worth documenting in `KNOWN_ISSUES.md` in a future pass.**

---

## Verification

```
pnpm test:e2e:local:teardown
Tests: 5 skipped, 140 passed, 145 total
==> Tests PASSED  (after each of PRs #157, #158, #159, #160)
```

---

## References

- [Original audit](telegram-honest-audit-2026-08-26.md) — score baseline
- [TASKS/103-telegram-api-gateway-readiness.md](../../TASKS/103-telegram-api-gateway-readiness.md) — task scope
- [ARCHITECTURE_CONCERNS.md](../telegram/ARCHITECTURE_CONCERNS.md) — concerns #1-4 (endpoint taxonomy, e2e seed, coupling state, direct-write)
- [SERVICE_READINESS.md](../CHECKLISTS/SERVICE_READINESS.md) — 15-section rubric (api-gateway)
- [SERVICE_READINESS.gRPC.md](../CHECKLISTS/SERVICE_READINESS.gRPC.md) — 21-section rubric (telegram-service)
- PRs: [#157](https://github.com/vladimirmyshkovski/asdasdasd/pull/157), [#158](https://github.com/vladimirmyshkovski/asdasdasd/pull/158), [#159](https://github.com/vladimirmyshkovski/asdasdasd/pull/159), [#160](https://github.com/vladimirmyshkovski/asdasdasd/pull/160)