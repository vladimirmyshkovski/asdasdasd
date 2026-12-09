# Task #178: auth-service honest audit (21-section rubric)

**Status**: In Progress (audit complete, PR pending)
**Branch**: `feature/178-auth-service-audit`
**Source**: `docs/CHECKLISTS/SERVICE_READINESS.md` + `SERVICE_READINESS.gRPC.md`; `docs/PRODUCTION_READINESS.json` → `untracked.backend-services`

---

## Description

auth-service is the last backend service without a standalone audit — the existing
`docs/audits/auth-honest-audit-2026-07-28.md` covers only `api-gateway/src/auth/`.
This task runs the full 21-section rubric over `apps/backend/auth-service/` (64 src
files, 7 proto domains, 38 EdgeQL queries, 21 migrations) with the gateway auth
surface as cross-reference, because the service delegates all authorization to the
gateway.

## Result

**49/100, 6 T1 blockers (3 critical) — NOT production-ready.**

| T1 | Severity | Summary |
|---|---|---|
| T1-AS-1 | CRITICAL | Cross-tenant member injection → Owner takeover (body org vs `X-Org-Id`, unscoped `roleId`) |
| T1-AS-2 | CRITICAL | Org update/delete/soft-delete has only `ApiKeyGuard`; hard delete cascades all tenant data |
| T1-AS-3 | CRITICAL | API-key create/list/revoke trusts body `organizationId`; mints keys for any org |
| T1-AS-4 | HIGH | `@Public` member/invitation `getById` leak emails + permissions |
| T1-AS-5 | HIGH | Invitation accept requires `OrgInvite` (invitee 403) and never inserts a Member |
| T1-AS-6 | HIGH | Seven mutations return fake success without DB writes (member/team/role delete, invitation revoke, account update) |

Full evidence and scoring: `docs/audits/auth-service-honest-audit-2026-12-08.md`.

## Changes

- `docs/audits/auth-service-honest-audit-2026-12-08.md` — 21-section scoring, T1 table,
  T2/T3 backlog, fix order.
- `docs/PRODUCTION_READINESS.json` — new `auth-service` domain entry (49/100,
  `not-production-ready`, 6 T1), removed from `untracked.backend-services`.
- Task breakdown: #179 (tenant scoping, T1-AS-1..3), #180 (invitation accept,
  T1-AS-5), #181 (stub RPCs, T1-AS-6), #182 (`@Public` PII, T1-AS-4).

## Acceptance

- Audit doc merged; readiness scoreboard shows `auth-service 49/100 T1:6`.
- `node scripts/readiness-check.js` passes (new-domain warning only).
- No code changes in this task.
