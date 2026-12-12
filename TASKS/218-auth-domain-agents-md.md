# Task #218: api-gateway auth domain AGENTS.md (§13, +1)

**Status**: Done
**Branch**: `feature/218-auth-domain-agents-md` (merged as `b1bc11750`, PR #267, 2026-12-12)
**Source**: `docs/PRODUCTION_READINESS.json` → auth domain `t3_backlog` §13
("auth/AGENTS.md missing"); `docs/audits/auth-honest-audit-2026-07-28.md` §13.

---

## Problem

`apps/backend/api-gateway/src/auth/` is the only high-complexity gateway
domain without a subdirectory `AGENTS.md` (cms, telegram, payment, billing
have one in the api-gateway root doc only). An agent entering the domain has
to reverse-engineer:

- two independent surfaces (REST controllers with `ApiKeyGuard`, GraphQL
  resolvers with `GqlAuthGuard`) and which decorator belongs to which;
- three guards plus `assertPermission`, and the cross-tenant rule that the
  asserted organization must be the resource's, never the caller's;
- one `getXServiceError()` helper per sub-resource and the no-try/catch
  convention that depends on them;
- per-module gRPC client registration + the deadline/internal-context wrapper.

## Scope

One file: `apps/backend/api-gateway/src/auth/AGENTS.md`, 30–80 lines,
telegraphic style of the other subdirectory docs. It references the root
`AGENTS.md`, `docs/auth/PERMISSIONS.md` and `docs/auth/grpc/README.md` instead
of duplicating them.

## Acceptance

- [x] Guard matrix: which surface uses which guard, what `@Public()` skips
- [x] Tenant rule: `assertPermission` takes the resource organization
- [x] Error helpers named per sub-resource; no try/catch in controllers
- [x] Client wiring, `withGrpcDeadline` + `x-internal-context`, throttles
- [x] Where the tests live and what they cover
- [x] Readiness JSON/MD: auth domain §13 item removed, next_steps updated
