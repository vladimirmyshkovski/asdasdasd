# Task #183: auth-service hardening to production-ready (65 → 85)

**Status**: Done — merged in PR #227
**Branch**: `feature/183-auth-service-hardening`
**Source**: `docs/audits/auth-service-readiness-reaudit-2026-12-09.md` → remaining backlog

---

## Description

T1-AS-1..6 are closed (PRs #223-#226), but the re-audit scored auth-service 65/100.
The gap to the ≥85 threshold is the T2/T3 backlog: no gRPC health check, no graceful
shutdown, hardcoded listen address, config that reads `MESSAGE_SERVICE_*` with no
fail-fast, empty `catch` blocks (30), no per-endpoint throttles on sensitive auth
mutations, no auth-service unit tests, no per-domain gRPC docs/proto BC policy, and dead
Cache/PostHog/Novu wiring.

## Changes

- §2: `grpc.health.v1` health check + `enableShutdownHooks()` + env-driven listen address.
- §4: per-endpoint `@Throttle` on sensitive auth mutations (org delete/soft-delete,
  member/team/role delete, invitation/key revoke).
- §7: every caught error is logged; drop dead `console.error`; global RPC exception filter.
- §9: auth-service service specs for the security-relevant domains.
- §10: remove unused PostHog/Novu/ioredis/Cache wiring.
- §11: fail-fast config with `AUTH_SERVICE_HOST/PORT` (legacy `MESSAGE_SERVICE_*` fallback)
  and validated defaults.
- §12: `createTeam` attributes creation to the calling member, not the org's first member.
- §8/§13/§14: per-domain gRPC docs + proto backward-compatibility policy.

## Acceptance

- Re-audit: ≥85/100, 0 T1.
- `pnpm --filter @kvads/auth-service exec tsc -p tsconfig.build.json --noEmit` + lint pass.
- `pnpm --filter @kvads/auth-service test` passes.
- `pnpm test:e2e:local` stays green (20/20 suites).
- Readiness JSON updated with the new score and the closed backlog items.

## Implemented (2026-12-09)

- **§2** — `grpc.health.v1.Health/Check` (`proto/health.proto`, `src/health/health.controller.ts`),
  `enableShutdownHooks()`, listen URL from `AUTH_SERVICE_HOST/PORT` with legacy
  `MESSAGE_SERVICE_*` fallback and port validation.
- **§4** — `@Throttle(10/60s)` on organization update/delete/soft-delete, member/team/role
  update/delete and invitation revoke.
- **§7** — all 30 empty `catch` blocks log the method + stack; four `console.error` calls
  removed; `GlobalRpcExceptionFilter` maps unhandled errors to gRPC `INTERNAL` and logs them.
- **§9** — 8 unit suites / 28 tests across account, organization, member, team, role,
  invitation and API key (validation, tenant miss, not-found, invite accept/expiry,
  createTeam attribution).
- **§10** — removed CacheModule/CacheInterceptor, PostHog/Novu wiring and their deps
  (plus cache-manager/ioredis); `@nestjs/cli`/`@nestjs/schematics` aligned to 11.
- **§11** — fail-fast `config.ts`: invalid port throws at boot; defaults instead of
  `NaN`/`undefined`; `AUTH_SERVICE_*` names with legacy fallback.
- **§12** — `CreateTeamRequest.accountId` (new proto field); `createTeam` attributes the
  team to the calling member, with the first-member fallback only for legacy callers.
- **§8/§13/§14** — `docs/auth/grpc/README.md`: per-domain contracts, tenant contract,
  error model, proto backward-compatibility policy.
- **§15** — correction: `dev.yml` already builds `pr-{N}-{sha}` images and passes the tag
  to `e2e.yml` (since #99); CI e2e tests branch source.
- **Infra** — local e2e compose mounts `apps/backend/auth-service/proto`.
- Re-audit: `docs/audits/auth-service-readiness-reaudit-2026-12-09-hardening.md` — 86/100,
  0 open T1; readiness JSON/MD updated.
