# Task #107: Create gRPC service-readiness checklist (analog of SERVICE_READINESS for backend microservices)

**Status**: ✅ Done — closed 2026-08-06 via PR on `feature/107-gRPC-service-checklist`
**Branch**: `feature/107-gRPC-service-checklist` from `develop`
**Reference**: [`docs/CHECKLISTS/SERVICE_READINESS.md`](../../docs/CHECKLISTS/SERVICE_READINESS.md) for api-gateway domains

---

## TL;DR

Created `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` — extension of `SERVICE_READINESS.md` (15 sections, 100pt for api-gateway) with **6 gRPC-specific sections (§16-21, 20pt)**. For backend services, total = §1-15 (re-weighted to 80pt) + §16-21 (20pt) = **100pt**. For api-gateway domains, scoring is unchanged (§1-15 = 100pt, §16-21 = N/A).

## Sections added

| § | Section | Weight | Notes |
|---|---------|--------|-------|
| 16 | gRPC handler hygiene | 6 | Error envelope (NOT_FOUND vs UNKNOWN), no business in controller, try/catch wrapping, RpcExceptionFilter, no raw @grpc/grpc-js, health endpoint |
| 17 | Webhook signature | 4 | HMAC verify, no `return true` stubs, IP whitelist, replay protection, constant-time compare |
| 18 | Financial precision | 4 | int64 cents for money (NOT float64), no `Math.floor(total * 0.05)` for fees, proto int64/string for crypto amounts, money round-trip test |
| 19 | Queue idempotency | 3 | Bull jobs with unique jobId, retry/backoff/DLQ, idempotency-key for financial ops, audit @Processor usage |
| 20 | Database-per-Service isolation | 1 | Schema doesn't import other services, cross-service via UUID not FK, unique DB name, migrations scoped |
| 21 | Multi-tenancy safety | 2 | All queries filter by organizationId, gRPC methods accept orgId from request, no global queries, integration test for org isolation |

## Why this checklist is different

**Original plan (in the Backlog draft):** 15 entirely new sections for gRPC services (proto contract, EdgeQL queries, etc.).

**What I actually shipped:** Extension pattern — keep the 15-section checklist as-is for api-gateway domains, ADD 6 gRPC-specific sections for backend services. Rationale:
- The original 15 sections ARE applicable to backend services (type safety, error handling, dependencies, config, etc.) — just need re-weighted importance (no Swagger, no HTTP server).
- Adding 6 sections as an **extension** is less disruptive to existing scores (auth 95, cms 88 stay unchanged for api-gateway audits).
- Re-weights are documented in the new checklist (column "gRPC вес" shows the backend-service weight for each §1-15).

## Source of truth

`docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` (created in this PR).

## Notes

- Use case: future audits of `auth-service`, `cms-service`, `telegram-service`, `payment-service`, `billing-service`.
- Reuses methodology from `auth-honest-audit-2026-07-28.md` and `cms-honest-audit-2026-07-24.md`.
- Pre-existing observation from `billing-honest-audit-2026-08-06.md` "gRPC-specific observations" formalized into §16-21.
- The original "Success Criteria" mentioned "15 sections, 100 pts" — superseded by 21 sections / 100pt / extension pattern (cleaner).

## Related

- `docs/CHECKLISTS/SERVICE_READINESS.md` — primary 15-section api-gateway checklist
- `docs/PRODUCTION_READINESS.md` — scoreboard
- `docs/audits/billing-honest-audit-2026-08-06.md` — first audit using gRPC-specific supplementary table
- `TASKS/96-auth-api-gateway-production-readiness.md` — checklist-author reference (api-gateway)
- `TASKS/102-cms-api-gateway-readiness.md` — sibling api-gateway audit
