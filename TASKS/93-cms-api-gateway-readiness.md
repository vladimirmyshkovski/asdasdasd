# Task #93: CMS API Gateway production-readiness (audit + 4-sub-PR plan)

**Status**: Backlog (audit complete, 4 sub-PRs pending)
**Parent**: [[./84-cms-service-audit-refactoring.md]]
**Predecessors**: PR #52 (W3 Part 1), PR #53 (F11 partial), PR #54 (@auth path aliases)

---

## Context

Production-readiness audit of `apps/backend/api-gateway/src/cms/` vs `apps/backend/api-gateway/src/auth/`. **Auth is the structural reference but NOT yet fully production-ready** — see [[./96-auth-api-gateway-production-readiness.md]] for the remaining auth gaps (HttpExceptionFilter, PermissionGuard usage, ApiKey DTO coverage, Swagger completeness, observability, security hardening). Until #96 lands, treat auth as the **structural shape** reference (file layout, DTO pattern, controller shape) but **not** as a complete exemplar.

CMS has multiple gaps in CRUD coverage, DTO validation, and auth/authz infrastructure usage that this task addresses.

The `@auth/*` path aliases added in PR #54 enable clean decorator/guard imports. After #96 lands, all `cms/*` resolvers and controllers should use `@auth/decorators/...` and `@auth/guards/...` for authn/authz — see Sub-PR 2 below.

---

## Audit findings

### Per-entity CRUD coverage (controllers)

| Entity | Endpoints | Full CRUD? | DTOs? | `helper.ts`? |
|---|---|---|---|---|
| auth/account | get, patch | partial (no list/delete) | ✓ 2 DTOs | ✓ |
| auth/organization | post, get(check-perm), get(:id), get(list), patch, delete | ✓ full | ✓ 7 DTOs | ✓ |
| auth/team, member, apikey, customrole, invitation | similar full coverage | ✓ | ✓ each | ✓ |
| **cms/content** | get(:id), post, patch(:id), delete(:id) | **partial** (no list) | ✓ 5 DTOs | n/a |
| **cms/plan** | get(:id), post(create), post(:channel) | **incomplete** (no update/delete/list) | ✓ 3 DTOs | n/a |
| **cms/order** | post(joins), get(joins/:id), post(views), get(views/:id), post(emojis), get(emojis/:id) | partial | **❌ 0 DTOs** | **❌ missing** |
| **cms/publication** | get(:id), post(create), patch(:id), post(:id/publish), delete(:id), get(byPlan/:planId), get(byChannel/:channelId) | most ops present | **❌ 0 DTOs** | ✓ |

### Shared infrastructure (cross-cutting)

| Infrastructure | auth | cms |
|---|---|---|
| `decorators/` (Public, RequirePermission, etc.) | ✓ 6 decorators | **❌ missing** |
| `guards/` (JwtGuard, PermissionGuard, etc.) | ✓ 5 guards | **❌ missing** |
| Per-entity `helper.ts` | ✓ 7 of 7 | ⚠️ 1 of 4 (publication only) |
| Per-entity `models/` (GraphQL) | ✓ 7 models | ✓ 4 models |

### Auth barrel exports (decorator/guard) — broken

`auth/decorators/index.ts` exports: `IS_PUBLIC_KEY, Public, JwtUser, GqlUser, ApiKeyUser`
**Does NOT export**: `Permission`, `RequirePermission` (files exist, just not re-exported)

`auth/guards/index.ts` exports: `jwt.guard, gql.guard, apikey.guard`
**Does NOT export**: `permission.guard` (file exists, just not re-exported)

**Without these exports, no service can use `@RequirePermission()` or `PermissionGuard` directly.**

### DTO pattern (reference: `auth/organization/dto/createOrganization.dto.ts`)

Auth uses:
- `class-validator` decorators (`@IsString`, `@IsUUID`, `@IsEnum`, `@IsNumber`, `@IsOptional`)
- `@nestjs/swagger` `@ApiProperty()` with description, example, required
- `@ApiHideProperty()` for fields injected by guards
- DTOs `implements` the proto request/response types
- Separate DTOs for Request, SuccessResponse, ErrorResponse, wrapper Response
- All DTOs in a single file with clear naming

CMS content follows this pattern. **CMS order and publication have zero DTOs** — no validation at the API Gateway layer.

### URL structure anomaly in cms/order

```
@Post('joins') @Get('joins/:id') @Post('views') @Get('views/:id') @Post('emojis') @Get('emojis/:id')
```

Per-sub-entity create+getById pattern. Standard RESTFul would be `@Post() @Get(':id') @Patch(':id') @Delete(':id')` with `type` field in body. Whether intentional needs verification.

---

## 4 sub-PR plan (sequential, prioritized)

### Sub-PR 1: `feat(auth): export permission decorator/guard from barrel`

**Goal**: Unblock `@RequirePermission()` / `PermissionGuard` usage across the gateway.

**Files**: 2
- `auth/decorators/index.ts` — add `export * from './permission.decorator'` and `export * from './require-permission.decorator'`
- `auth/guards/index.ts` — add `export * from './permission.guard'`

### Sub-PR 2: `feat(cms): apply @Public() and @RequirePermission() decorators`

**Goal**: Real authn/authz on CMS endpoints. Adds `JwtAuthGuard` + `PermissionGuard` + `@Public()` to all 4 CMS resolvers.

**Files**: ~5-8 (decorator annotations, no new files)

### Sub-PR 3: `feat(cms): complete CRUD for plan + list endpoint for content`

**Plan entity — add 3 endpoints** (currently only has get-by-id and create):
- `@Patch(':id')` (update) — with `UpdatePlanRequestDto`
- `@Delete(':id')` (delete) — with `DeletePlanRequestDto`
- `@Get()` (list) — with `ListPlansRequestDto`

**Content entity — add 1 endpoint**:
- `@Get()` (list) — with `ListContentsRequestDto`

**Files**: ~6-8 new DTOs + 4 controller methods

### Sub-PR 4: `feat(cms): add complete DTOs for order and publication entities`

**Goal**: Full DTO coverage for 2 entities with **zero** DTOs. Largest sub-PR.

**Order DTOs** (~9 DTOs for joins/views/emojis):
- CreateJoinsOrder / CreateViewsOrder / CreateEmojisOrder
- GetJoinsOrderById / GetViewsOrderById / GetEmojisOrderById
- (list if added)

**Publication DTOs** (~7 DTOs):
- CreatePublication / GetPublicationById / ListPublications / UpdatePublication / DeletePublication
- PublishPublication
- GetPublicationsByPlanId / GetPublicationsByChannelId

**Files**: ~12-20 new DTO files

---

## File map

| Path | Sub-PR | Action |
|---|---|---|
| `auth/decorators/index.ts` | 1 | Add 2 exports |
| `auth/guards/index.ts` | 1 | Add 1 export |
| `cms/content/content.resolver.ts` | 2 | Add decorators |
| `cms/plan/plan.resolver.ts` | 2 | Add decorators |
| `cms/order/order.resolver.ts` | 2 | Add decorators |
| `cms/publication/publication.resolver.ts` | 2 | Add decorators |
| `cms/plan/plan.controller.ts` | 3 | Add 3 endpoints |
| `cms/content/content.controller.ts` | 3 | Add 1 endpoint |
| `cms/plan/dto/*.dto.ts` | 3 | Add 3-5 new DTOs |
| `cms/content/dto/*.dto.ts` | 3 | Add 1-2 new DTOs |
| `cms/order/dto/*.dto.ts` | 4 | Add 9-12 new DTOs |
| `cms/publication/dto/*.dto.ts` | 4 | Add 7-8 new DTOs |

---

## Verification (all sub-PRs)

- `pnpm --filter api-gateway build` exit 0
- `pnpm --filter api-gateway lint` exit 0
- `pnpm test:e2e` (or CI e2e) — 100% pass
- Manual: unauthenticated POST → 401; valid JWT + correct permission → 200; valid JWT + wrong permission → 403

## Recommended execution order

**1 → 2 → 3 → 4** (sequential, each in separate PR for easy review)

Or **1+2 in one PR, 3+4 in another** (2 large PRs)

**My recommendation: 1+2 together** (auth exports + decorators are small and related), **3+4 in separate PRs** (one per entity — order, publication — for easier review). That's 4 PRs total.

## References

- `apps/backend/api-gateway/src/auth/` — **structural** reference (file layout, DTO pattern); **not fully production-ready** until #96 lands
- `auth/organization/dto/createOrganization.dto.ts` — reference DTO pattern
- `auth/decorators/permission.decorator.ts` — exists, needs barrel export
- `auth/decorators/require-permission.decorator.ts` — exists, needs barrel export
- `auth/guards/permission.guard.ts` — exists, needs barrel export
- [[./96-auth-api-gateway-production-readiness.md]] — **must land first** (foundational gaps block this task from being fully production-ready)
- `cms/` — target of refactor
- PR #54 (@auth path aliases) — enables clean decorator/guard imports
- AGENTS.md, CONTRIBUTING.md, docs/VALIDATION.md §8 (chat-confirm gate)
