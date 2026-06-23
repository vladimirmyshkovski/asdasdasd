# Task #78: Align auth-gateway module structure

**Status**: Done
**Branch**: `feature/78-auth-gateway-alignment`
**PR**: #27 (squash-merged to develop as 9a3f48b0)

---

## Description
Restructure `apikey` module in `apps/backend/api-gateway/src/auth/` to match the pattern of peer modules (account, member, organization, customrole, invitation, team). Extract gRPC client logic into `ApikeyService`, add `ApikeyResolver` for GraphQL access (frontend creates keys via UI), centralize `IS_PUBLIC_KEY` decorator, migrate from single `auth.logger.ts` to per-module `getLogger`, and remove hard-coded JWT secret fallback.

## Why
Audit (`apps/backend/api-gateway/src/auth/`) revealed 11 inconsistencies: `apikey` is missing 6 of 8 standard components; `IS_PUBLIC_KEY` is declared 3 times (in `jwt.decorator.ts`, `gql.decorator.ts`, `jwt.guard.ts`); `PermissionGuard` is defined but unused; logger pattern is inconsistent; JWT secret has a hard-coded fallback that looks like a real production secret. These create maintenance burden and one is a security concern (secret leak).

## Acceptance Criteria
- `apikey.module.ts`, `apikey.service.ts`, `apikey.resolver.ts`, `apikey.helper.ts`, `models/apikey.model.ts`, `index.ts` all exist
- `ApikeyModule` wired into `AuthModule` and registered in Apollo `include` in `app.module.ts`
- `decorators/public.decorator.ts` is the single source of `IS_PUBLIC_KEY`
- `auth.logger.ts` deleted; all services use `getLogger('FooService')` from `@kvads/common-module`
- `jwt.guard.ts` and `gql.guard.ts` use `configService.getOrThrow('JWT_ACCESS_SECRET')` — no fallback
- `api-gateway/AGENTS.md` updated with dual-channel auth rule (REST → X-API-KEY, GraphQL → JWT Bearer)
- `pnpm lint && pnpm build:sequential` clean
- e2e auth tests pass
- PR merged to develop

## Draft Plan
See `.omo/plans/auth-gateway-alignment.md`

## Notes
- Architectural decision: dual-channel auth (REST → X-API-KEY, GraphQL → JWT Bearer)
- `PermissionGuard` out of scope — leave for future task
