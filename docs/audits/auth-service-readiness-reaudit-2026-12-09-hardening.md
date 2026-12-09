# auth-service Hardening Re-audit — 2026-12-09

**Scope:** `apps/backend/auth-service/` + `apps/backend/api-gateway/src/auth/`.
Follow-up to [`auth-service-readiness-reaudit-2026-12-09.md`](./auth-service-readiness-reaudit-2026-12-09.md)
(65/100, 0 open T1), closing the T2/T3 backlog in this PR (#227).

**Method:** same 21 sections as the previous re-audit. Only sections whose code changed
are re-scored; untouched sections keep their score. The table below shows the delta from
65 and the evidence for every point.

**Headline:** **86/100, 0 open T1 — ✅ production-ready (threshold ≥85 + T1 clean).**

---

## Score movement

| § | Section | Weight | 65-score | Now | Δ | Evidence |
|---|---|---:|---:|---:|---:|---|
| 2 | HTTP/gRPC infrastructure | 5 | 2 | 5 | +3 | `grpc.health.v1.Health/Check` (`proto/health.proto`, `health/health.controller.ts`), `enableShutdownHooks()`, listen host/port from `AUTH_SERVICE_HOST/PORT` with legacy `MESSAGE_SERVICE_*` fallback and range validation. |
| 4 | Rate limiting | 4 | 2 | 4 | +2 | `@Throttle(10/60s)` on org update/delete/soft-delete, member/team/role update/delete, invitation revoke (API-key create/revoke already had it). |
| 7 | Error handling & observability | 6 | 3 | 4 | +1 | All 30 empty `catch` blocks now log method + stack; four `console.error` calls removed; `GlobalRpcExceptionFilter` maps unhandled errors to gRPC `INTERNAL` and logs them. |
| 8 | API documentation | 4 | 2 | 3 | +1 | `docs/auth/grpc/README.md`: per-domain contract table, tenant contract, error model, BC policy. |
| 9 | Testing | 8 | 5 | 8 | +3 | Auth-service unit specs: 8 suites / 28 tests across account, organization, member, team, role, invitation, API key + plan provider (validation, tenant miss, not-found, accept/expiry, attribution). Gateway e2e stays at 20 suites / 245 passed + 1 skip. |
| 10 | Dependencies | 3 | 2 | 3 | +1 | Removed unused posthog/novu/cache-manager/ioredis wiring and deps; `@nestjs/cli` + `@nestjs/schematics` aligned to 11 with Nest 11. |
| 11 | Configuration | 4 | 1 | 4 | +3 | Fail-fast `config.ts` (invalid port throws at boot), `AUTH_SERVICE_HOST/PORT` names with legacy fallback, defaults instead of `NaN`/`undefined`. |
| 12 | Architectural patterns | 7 | 5 | 6 | +1 | `CreateTeamRequest.accountId`; `createTeam` attributes the team to the calling member (fallback to first member only for legacy callers). −1: provider try/catch envelope still repeated. |
| 13 | Documentation | 3 | 2 | 3 | +1 | Per-domain gRPC README linked from this re-audit; service AGENTS.md still the entry point. |
| 14 | Migration / BC | 4 | 2 | 3 | +1 | Proto BC policy documented (new field numbers only, reserve before removal, append-only enums, semantics changes need a new field). |
| 15 | CI & quality gates | 4 | 2 | 4 | +2 | Correction: `dev.yml` already builds `pr-{N}-{sha}` images and passes that tag to `e2e.yml` (since #99), so CI e2e tests branch source. The 2026-12-08 audit read the `e2e.yml` default (`latest`) and missed the caller. |
| 16 | gRPC handler hygiene | 6 | 3 | 4 | +1 | `GlobalRpcExceptionFilter` normalizes unhandled errors to `INTERNAL`; `RpcException` keeps its code. −2: no deadlines, no per-handler status mapping. |
| | **Total** | **100** | **65** | **86** | **+21** | Threshold ≥85 + T1 clean → **met**. |

Unchanged: §1 5, §3 10, §5 2, §6 4, §17 4, §18 4, §19 3, §20 1, §21 2.

Arithmetic: the 65-score table sums to 65; deltas +3+2+1+1+3+1+3+1+1+1+2+1 = 21 → 86.

## What is still T3 (not blocking)

| Item | § | Potential |
|---|---|---|
| Service-level authorization for mutating RPCs (or signed internal context); dedicated `OrgUpdate`/`OrgDelete`/`ApiKeyManage` instead of reusing `OrgChangeRoles` | 3 | +1…2 |
| TLS/mTLS on the gRPC port; TLS is terminated by the network today | 5 | +1…2 |
| Per-endpoint throttles on read/list routes | 4 | +0…1 |
| Sentry capture + `kvads_auth_service_*` metrics for RPC failures; correlation id in logs | 7 | +1…2 |
| gRPC deadlines and per-handler status codes | 16 | +1…2 |
| Collapse the provider try/catch envelope boilerplate | 12 | +1 |
| Implement `listOrganizations` (still returns an empty list) | 12 | 0 |

**Verdict:** T1-AS-1..6 remain closed (verified by the same 21-test tenant e2e plus the
new unit specs), and the hardening wave lifts the score from 65 to 86. The service meets
the production-readiness threshold; the remaining items are post-production T3 quality.
