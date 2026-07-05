# Task #96: auth API Gateway production-readiness (post-#78 audit + multi-PR plan)

**Status**: 🟡 In Progress (PR 1 + PR 2 committed)
**Branch**: `feature/96-auth-api-gateway-production-readiness`
**Predecessors**: Task #78 (auth-gateway-alignment) ✅ DONE — handled structural alignment (apikey module, IS_PUBLIC_KEY dedup, JWT secret fallback removal, dual-channel auth)
**Sibling**: Task #93 (cms-api-gateway-readiness) — backlogs CMS to be production-ready; **assumes auth IS production-ready**, which is only partially true. This task (#96) addresses the remaining auth gaps.

---

## Progress

### Committed on `feature/96-auth-api-gateway-production-readiness`

| Commit | PR | Description | Files |
|--------|-----|-------------|-------|
| `a7ac910f1` | PR 1a (type safety foundation) | `@common/*` alias + `UNRECOGNIZED_ERROR_MESSAGE` constant + `JwtUserPayload` + `ApiKeyUserPayload` interfaces; replace inline user types in all 7 controllers; switch relative `../guards/../decorators/...` to `@auth/...` aliases | 17 |
| `6ed8b179a` | PR 1b (HTTP infrastructure) | `correlationIdMiddleware` + enhanced `AllExceptionsFilter` with correlationId + ValidationPipe `whitelist + forbidNonWhitelisted` | 3 |
| `74c7f9757` | PR 1c (REST normalization) | `GET /check-permission` → `POST /check-permission` with body | 1 |
| `eef616cc7` | PR 2 (PermissionGuard roll-out) | `@UseGuards(PermissionGuard) + @RequirePermission(...)` on admin operations: `deleteMember` (OrgRemoveMember), `deleteCustomRole`/`updateCustomRole` (OrgChangeRoles), `revokeInvitation` (OrgInvite) | 3 |

### Deferred (design discussion needed)

| Item | Reason |
|------|--------|
| 204 for DELETE | API-breaking (return type change). E2E tests expect body. |
| Pagination on list endpoints | Service-side pagination contract needed in proto. |
| `deleteOrganization` + `revokeApiKey` PermissionGuard | Destructive, separate design review. |

---

## Context

`apps/backend/api-gateway/src/auth/` is the **reference implementation** for all other API Gateway modules and the input for Scalar (→ MCP / SDK generation for end-users). Frontend uses **GraphQL** exclusively; end-users use **REST**.

Task #78 fixed the structural alignment (apikey module, barrel exports for Public decorator, JWT secret leak). But task #93 (CMS audit) noted that `#RequirePermission` and `PermissionGuard` are **defined but never used** — that's a known gap.

More importantly: production-readiness audit (2026-07-03, see `docs/AUTH_PRODUCTION_READINESS_AUDIT.md`) revealed deeper gaps in:
- DTO coverage (apikey.rest uses raw interfaces)
- Error handling (no global filter, no correlation IDs)
- Validation (no global whitelist)
- Observability (no metrics, no audit log, no logger in controllers)
- Security (no rate limiting, no CORS, no helmet, no request size limits)
- REST conventions (some endpoints use wrong methods)
- Swagger completeness (no `@ApiOperation`, `@ApiParam`, `@ApiSecurity`)

**This is a foundational task — auth must be production-ready before CMS, payment, billing, etc. can match it.**

---

## Audit Findings (summary, full version in `docs/AUTH_PRODUCTION_READINESS_AUDIT.md`)

### Cross-cutting infrastructure gaps (P0)

| Area | Current | Need |
|------|---------|------|
| Error responses | per-controller try/catch with `BadGatewayException('Unrecognized error!')` | Global `HttpExceptionFilter` with normalized JSON: `{ statusCode, timestamp, path, correlationId, error: {...} }` |
| Correlation IDs | none | Middleware generating UUID per request, injecting into logger context, echoing in response header |
| Validation | inconsistent (`class-validator` in some DTOs, raw interfaces in apikey.rest) | Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` |
| Metrics | none | `@willsoto/nestjs-prometheus` + `/metrics` endpoint: HTTP requests (Counter), latency (Histogram), errors (Counter), gRPC calls (Counter) |
| Rate limiting | none | `@nestjs/throttler` on auth endpoints |
| CORS | not configured | `app.enableCors()` from `main.ts` with config-driven origins |
| Helmet | none | `helmet` middleware |
| Request size limits | not set | `bodyParser.json({ limit: '1mb' })` |
| Audit log | none | Interceptor wrapping sensitive operations; DB table (or external sink) |
| Logger in controllers | some services only, none in controllers | All controllers log errors + key state transitions |

### Per-controller gaps (P0/P1)

| Controller | Issues |
|------------|--------|
| **account** | Only 2 endpoints (GET, PATCH), no POST. Inconsistent — should be REMOVED from REST entirely (creation = EdgeDB ext::auth; update via GraphQL for frontend). |
| **apikey** | REST controller uses **raw interfaces** instead of DTOs → no validation, no Swagger schema. Only 1 of 6 needed DTOs exists. Missing endpoints: rotate, get-by-id. No `expiresAt` field. |
| **invitation** | `GET /accept` should be `POST /accept`. `by-token/:token` should be `@Public()`. |
| **organization** | `GET /check-permission` should be `POST /check-permission` (takes body). |
| **team, member, customrole** | Class-level `@UseGuards` inconsistent (method-level for some). No 204 on DELETE. |
| **all** | List endpoints lack pagination (`?limit=N&offset=M`). No `@ApiOperation`, `@ApiParam`, `@ApiQuery`, `@ApiBody`. No `@ApiSecurity('x-api-key')`. |

### Authorization unused

- `PermissionGuard` defined but grep = 0 usages anywhere
- `@RequirePermission` defined but grep = 0 usages anywhere
- `permission.decorator.ts` + `require-permission.decorator.ts` files exist but **not re-exported** from `auth/decorators/index.ts`
- `permission.guard.ts` exists but **not re-exported** from `auth/guards/index.ts`

Without these exports, no controller can use them. (Task #93 noted this; #78 deferred.)

### Type safety

- `user: { token: string; account: string }` inline type → needs `JwtUserPayload` interface in `auth/interfaces.ts`
- `Omit<UpdateXDto, 'id'>` in method signatures → needs separate per-method DTOs (e.g., `UpdateMemberRequestBodyDto`)
- `apikey.rest.controller` → inline response types

### GraphQL gaps

- No `@Description()` decorators on any GraphQL types
- Resolvers reuse proto types instead of dedicated GraphQL `Input` types

---

## Acceptance Criteria

### Wave 1 — Foundational infrastructure (P0, blocks production)

- [ ] **Global `HttpExceptionFilter`** at `common/filters/global-http-exception.filter.ts` — normalize all errors to `{ statusCode, timestamp, path, correlationId, error: { code, message } }`
- [ ] **`UNRECOGNIZED_ERROR_MESSAGE` constant** at `common/errors/constants.ts`; replace all `BadGatewayException('Unrecognized error!')` usages
- [ ] **Correlation ID middleware** at `common/middleware/correlation-id.middleware.ts` — generates UUID if not present, sets header, injects into logger context
- [ ] **Global `ValidationPipe`** in `main.ts` with `whitelist: true, forbidNonWhitelisted: true, transform: true, transformOptions: { enableImplicitConversion: true }`
- [ ] **Class-level `@UseGuards(JwtAuthGuard)`** on every auth controller (member, customrole, team, invitation, organization) — consistent with `account` and `apikey.rest`
- [ ] **204 No Content** responses on every DELETE method
- [ ] **Convert `GET /accept` → `POST /accept`** in invitation controller
- [ ] **Convert `GET /check-permission` → `POST /check-permission`** in organization controller
- [ ] **Pagination** added to all list endpoints with `?limit=N&offset=M` query params (default: 20, max: 100)

### Wave 2 — Authorization roll-out (P1, needed for permissions)

- [ ] **Barrel exports** added to `auth/decorators/index.ts`: `export * from './permission.decorator'`, `export * from './require-permission.decorator'`
- [ ] **Barrel export** added to `auth/guards/index.ts`: `export * from './permission.guard'`
- [ ] **`PermissionGuard` applied** via global `APP_GUARD` provider OR method-level `@UseGuards(JwtAuthGuard, PermissionGuard)`
- [ ] **`@RequirePermission(...)` applied** to admin operations: `deleteOrganization`, `deleteMember`, `revokeInvitation`, `revokeApiKey`, `deleteCustomRole`, `updateCustomRole`
- [ ] **Public endpoints explicitly marked** with `@Public()`: `team/getTeam`, `invitation/by-token/:token`

### Wave 3 — Observability + Security (P1, needed for public launch)

- [ ] **Prometheus module** wired (`/metrics` endpoint) with request counter, latency histogram, error counter, gRPC call counter
- [ ] **Rate limiting** via `@nestjs/throttler` on auth endpoints (e.g. 100/min on list/create)
- [ ] **CORS** configured in `main.ts` (origin from config)
- [ ] **Helmet** installed, wired into `main.ts`
- [ ] **Request size limits** in `main.ts`: `bodyParser.json({ limit: '1mb' })`
- [ ] **Audit log** interceptor created at `common/interceptors/audit-log.interceptor.ts` + initial DB table OR log sink
- [ ] **Logger added to all controllers** (currently missing in most)

### Wave 4 — ApiKey hardening (P0, critical for security)

- [ ] **Full DTO coverage** for apikey REST controller — replace all `interface` types with `class-validator` classes
- [ ] **Response DTO split**: `CreateApiKeyResponseDto` (with `plaintextKey`) vs `ApiKeyResponseDto` (without) — `@Exclude()` on `plaintextKey` in non-create DTOs
- [ ] **New endpoints added**:
  - `GET /auth/api-keys/:id` — single key metadata
  - `POST /auth/api-keys/:id/rotate` — rotate (returns new plaintext once)
- [ ] **`expiresAt` field** added to apikey schema (optional), with `T-30d/T-7d/T-1d` warning hooks (Novu integration out of scope but design for it)
- [ ] **Audit log** on every apikey operation (create, rotate, revoke)

### Wave 5 — REST cleanup + Swagger completeness (P2, polish)

- [ ] **Account controller deleted** (REST-only removal; keep GraphQL `getCurrentAccount` mutation)
- [ ] **Swagger completeness** across all controllers: `@ApiOperation`, `@ApiParam`, `@ApiQuery`, `@ApiBody`, `@ApiSecurity('x-api-key')`
- [ ] **`JwtUserPayload` interface** in `auth/interfaces.ts` — replace inline `{ token, account }` types
- [ ] **Per-method DTOs** replacing `Omit<XDto, 'id'>` patterns
- [ ] **Helpers consolidated** into `common/errors/` (one `auth-service-error.ts` with all error code mappings)
- [ ] **GraphQL `@Description()`** decorators on all input/object types
- [ ] **README.md** at `apps/backend/api-gateway/src/auth/`
- [ ] **gRPC retry/timeout** config on auth-service gRPC clients

### Nice to have (P3)

- [ ] Unit tests for `PermissionGuard`, `JwtAuthGuard`, `ApiKeyGuard` (complex logic only)
- [ ] CSRF protection (only if cookie flows ever added)
- [ ] API versioning (`/v1/auth/...`)
- [ ] Deprecation policy for old endpoints

---

## Draft Plan — 5 PRs (sequential)

### PR 1: infrastructure foundation (Wave 1 + Wave 2)
**Goal**: Unblock proper error handling, validation, and permission usage across the gateway.

**New files** (~7):
- `src/common/filters/global-http-exception.filter.ts`
- `src/common/middleware/correlation-id.middleware.ts`
- `src/common/errors/constants.ts`
- `src/common/errors/auth-service-error.ts`
- `src/common/interceptors/correlation-id.interceptor.ts`
- `src/auth/interfaces.ts` (with `JwtUserPayload`)

**Modified files** (~15):
- `src/main.ts` (ValidationPipe, Helmet, CORS, bodyParser limits, global filter, correlation ID middleware)
- `src/auth/member/member.controller.ts` (class-level guard, 204, Swagger completeness)
- `src/auth/customrole/customrole.controller.ts` (same)
- `src/auth/team/team.controller.ts` (same)
- `src/auth/invitation/invitation.controller.ts` (same + POST /accept)
- `src/auth/organization/organization.controller.ts` (same + POST /check-permission)
- `src/auth/decorators/index.ts` (barrel exports)
- `src/auth/guards/index.ts` (barrel export)
- All `*.helper.ts` files (use `UNRECOGNIZED_ERROR_MESSAGE` constant)
- All list DTOs (add pagination fields)

**Estimated**: 1 PR, ~22 files, ~400 LOC

---

### PR 2: permission guard roll-out (Wave 2 continued)
**Goal**: Real authorization on admin operations.

**Modified files** (~7):
- All admin operation controllers get `@UseGuards(JwtAuthGuard, PermissionGuard) + @RequirePermission(...)`
  - `deleteOrganization`, `deleteMember`, `deleteCustomRole`, `deleteTeam`
  - `revokeInvitation`, `revokeApiKey`
  - `updateCustomRole`
- `invitation.controller.ts` — add `@Public()` on `by-token/:token`
- Permission enum matches `auth.esdl:6-12` (already exists)

**Estimated**: 1 PR, ~7 files, ~30 LOC (mostly decorators)

---

### PR 3: observability + security (Wave 3)
**Goal**: Make auth observable and rate-limited.

**New files** (~5):
- `src/common/prometheus/prometheus.module.ts`
- `src/common/prometheus/metrics.service.ts`
- `src/common/interceptors/audit-log.interceptor.ts`
- `src/common/decorators/audit-action.decorator.ts`
- `src/common/middleware/rate-limit.middleware.ts` (or `@nestjs/throttler` config)

**Modified files** (~3):
- `src/main.ts` (Prometheus mount, throttler global config)
- `src/auth/apikey/apikey.rest.controller.ts` (audit log on every endpoint)
- `src/auth/organization/organization.controller.ts` (audit log on delete)

**Estimated**: 1 PR, ~8 files, ~300 LOC

---

### PR 4: ApiKey DTO hardening (Wave 4)
**Goal**: Production-grade ApiKey REST API.

**New files** (~6):
- `src/auth/apikey/dto/create-api-key.request.dto.ts`
- `src/auth/apikey/dto/create-api-key.response.dto.ts` (with plaintextKey)
- `src/auth/apikey/dto/api-key.response.dto.ts` (without plaintextKey, `@Exclude()`)
- `src/auth/apikey/dto/list-api-keys.request.dto.ts` (pagination)
- `src/auth/apikey/dto/rotate-api-key.response.dto.ts`
- `src/auth/apikey/dto/revoke-api-key.request.dto.ts`

**Modified files** (~3):
- `src/auth/apikey/apikey.rest.controller.ts` (replace `interface` with DTO classes; add `GET /:id` + `POST /:id/rotate`)
- `src/auth/apikey/apikey.service.ts` (validate expiresAt, support rotate)
- `auth.esdl` + new migration (add `expires_at` field to ApiKey)

**Estimated**: 1 PR, ~9 files, ~250 LOC + 1 migration

---

### PR 5: cleanup + Swagger + polish (Wave 5)
**Goal**: Doc completeness, code consistency, REST cleanup.

**Modified files** (~12):
- `src/auth/account/account.controller.ts` — DELETE entirely (REST)
- `src/auth/account/account.module.ts` — remove from REST registration
- `src/main.ts` — add helmet middleware
- All controllers — full Swagger decorators (`@ApiOperation`, `@ApiParam`, etc.)
- All resolvers — `@Description()` decorators
- All controllers — replace `{ token, account }` inline types with `JwtUserPayload`
- All controller methods — replace `Omit<XDto, 'id'>` with proper request body DTOs
- `src/common/errors/` — consolidate helpers
- `apps/backend/auth-service/src/apikey/` (proto client) — add gRPC retry/timeout config

**New files** (~2):
- `apps/backend/api-gateway/src/auth/README.md`
- `apps/backend/api-gateway/src/auth/apikey/dto/api-key-list-item.dto.ts`

**Estimated**: 1 PR, ~14 files, ~600 LOC (mostly Swagger annotations + GraphQL descriptions)

---

## Recommended Execution Order

`PR 1` → `PR 2` → `PR 3` → `PR 4` → `PR 5`

PRs 1-2 are foundational (block proper auth/admin work). PR 3 is independent (observability). PR 4 is security-critical but separate. PR 5 is polish — should come last.

Alternative: merge PR 1+2 in one (foundational infra + permissions), split the rest as 4 PRs.

---

## File Map

| Path | PR | Action |
|------|-----|--------|
| `src/common/filters/global-http-exception.filter.ts` | 1 | new |
| `src/common/middleware/correlation-id.middleware.ts` | 1 | new |
| `src/common/errors/constants.ts` | 1 | new |
| `src/common/errors/auth-service-error.ts` | 1 | new (consolidate helpers) |
| `src/common/interceptors/correlation-id.interceptor.ts` | 1 | new |
| `src/auth/interfaces.ts` | 1 | new (`JwtUserPayload`) |
| `src/main.ts` | 1,3,5 | modify (ValidationPipe, helmet, CORS, bodyParser, global filter) |
| `src/auth/member/member.controller.ts` | 1,2,5 | modify |
| `src/auth/customrole/customrole.controller.ts` | 1,2,5 | modify |
| `src/auth/team/team.controller.ts` | 1,2,5 | modify |
| `src/auth/invitation/invitation.controller.ts` | 1,2,5 | modify |
| `src/auth/organization/organization.controller.ts` | 1,2,3,5 | modify |
| `src/auth/apikey/apikey.rest.controller.ts` | 3,4,5 | modify |
| `src/auth/apikey/apikey.service.ts` | 4 | modify |
| `src/auth/apikey/dto/*.dto.ts` | 1,4 | new + modify |
| `src/auth/decorators/index.ts` | 1 | modify (barrel exports) |
| `src/auth/guards/index.ts` | 1 | modify (barrel export) |
| `src/auth/account/account.controller.ts` | 5 | DELETE |
| `src/auth/account/account.module.ts` | 5 | modify (remove from REST) |
| `src/common/prometheus/*` | 3 | new |
| `src/common/interceptors/audit-log.interceptor.ts` | 3 | new |
| `apps/backend/auth-service/dbschema/auth.esdl` | 4 | modify (add expires_at) |
| `apps/backend/auth-service/dbschema/migrations/` | 4 | new migration |
| `apps/backend/api-gateway/src/auth/README.md` | 5 | new |

---

## Verification (per PR + final)

- `pnpm --filter api-gateway build` exit 0
- `pnpm --filter api-gateway lint` exit 0
- `pnpm test:e2e` — 100% pass (existing e2e suite should cover the modified flows)
- Manual smoke test for each new endpoint
- Manual smoke test for each error scenario (401, 403, 404, 422)
- `/metrics` endpoint returns Prometheus format
- `/auth/api-keys/:id/rotate` returns new plaintext only once

---

## Open Questions (need owner input)

1. **ApiKey expiration policy**: should it be required (force expiration) or optional (backward compat)? My recommendation: optional with warnings.
2. **ApiKey audit log storage**: separate DB table, or external sink (Loki)? My recommendation: start with DB table; switch later.
3. **Permission propagation to other gateway modules**: should `PermissionGuard` be applied cross-module immediately, or wait until CMS (#93) is production-ready? My recommendation: apply to auth-only first; CMS gets it via #93.
4. **Account removal from REST**: confirm deletion is OK? Account creation goes through EdgeDB `ext::auth::EmailPasswordFactor`, so removing the REST side is safe.
5. **Rate limits for `/auth/api-keys/create|rotate`**: 10/hour per account seems strict. What's reasonable?

---

## Notes

- This task is **architecturally locked** — REST for end-users, GraphQL for frontend. Do NOT propose breaking changes that blur this line.
- Task #93 currently assumes auth is production-ready. **#93 should be amended** after this task completes (it depends on auth being foundational).
- **Path alias `@auth/*`** is configured in `apps/backend/api-gateway/tsconfig.json` (from PR #54). All new auth decorators/guards MUST be re-exported via barrel `index.ts` so cross-module imports work as `@auth/guards/jwt.guard`, `@auth/decorators/require-permission.decorator`, etc. CMS (#93) and other modules use this alias.
- `docs/AUTH_PRODUCTION_READINESS_AUDIT.md` (created 2026-07-03) has the full audit report behind this task.
- E2E tests (task #67) are the primary verification tool — unit tests only for complex logic.

---

## References

- `docs/AUTH_PRODUCTION_READINESS_AUDIT.md` — full audit (2026-07-03)
- `TASKS/78-auth-gateway-alignment.md` — predecessor (done)
- `TASKS/93-cms-api-gateway-readiness.md` — sibling (assumes auth is ready; should reference #96)
- `TASKS/67-fix-auth-e2e-tests.md` — e2e tests (verification tool)
- `TASKS/30-podklyuchit-logger.md` — global logger (related, partially overlaps)
- `apps/backend/auth-service/dbschema/auth.esdl` — schema source of truth
- `apps/backend/api-gateway/src/auth/` — target directory
- `apps/backend/auth-service/src/apikey/` — gRPC service to update
- `apps/backend/api-gateway/tsconfig.json` — `@auth` and `@auth/*` path aliases (PR #54)
- PR #54 — `@auth/*` path aliases enables clean cross-module imports
- `libs/proto/auth/apikey.pb.ts` — proto source of truth for ApiKey
- AGENTS.md, CONTRIBUTING.md, docs/VALIDATION.md §8 (chat-confirm gate)
