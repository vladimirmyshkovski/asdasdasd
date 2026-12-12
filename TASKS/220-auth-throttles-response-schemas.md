# Task #220: auth §4/§8/§11 — per-endpoint throttles, response schema, config verdict

**Status**: In Progress
**Branch**: `feature/220-auth-throttles-response-schemas`
**Source**: `docs/PRODUCTION_READINESS.json` → auth `t3_backlog`
(§4 per-endpoint throttles, §8 incomplete response schemas, §11 auth-specific
Zod config); `docs/audits/auth-honest-audit-2026-07-28.md` rows 4, 8, 11.

---

## Problem

The auth gateway domain is at 95/100 with three T3 leftovers:

- **§4** — reads and PATCH/DELETE have per-endpoint throttles (60/60 s reads,
  10/60 s mutations), but nine mutating handlers still run on the global
  100/60 s default only: `POST /organizations`,
  `POST /organizations/check-permission`, `POST /organizations/:id/leave`,
  `POST /teams`, `POST /members`, `POST /customroles`, `POST /invitations`,
  `POST /invitations/accept`, `PATCH /account`.
- **§8** — `POST /organizations` is the one `@ApiCreatedResponse` in the
  auth controllers without `type:`; Swagger shows no response model for it.
- **§11** — the audit finding ("5 `process.env.*` refs in auth, no
  auth-specific config file") is stale: the domain has **0** `process.env`
  references and the global Zod schema (`src/common/configs/config.ts`)
  validates everything it reads. No per-domain config file exists anywhere in
  the gateway, so there is nothing to move.

## Design

- Nine `@Throttle` decorators, matching the house limits: creates 20/60 s
  (cms create convention), `accept`/`leave`/`PATCH account` 10/60 s,
  `check-permission` 60/60 s (read-like oracle used by the UI).
- `type: CreateOrganizationResponseDto` on the create response.
- §11 removed from the backlog with the evidence above; no new file.
- Unit spec asserting the per-handler metadata for the nine endpoints, so a
  decorator cannot be silently dropped later.

## Acceptance

- [x] Nine handlers have an explicit `@Throttle`
- [x] Limits: creates 20/60 s, sensitive mutations 10/60 s, check-permission 60/60 s
- [x] `POST /organizations` documents `CreateOrganizationResponseDto`
- [x] Spec covers the nine handlers
- [x] Readiness JSON/MD: auth §4/§8/§11 removed, milestone added
