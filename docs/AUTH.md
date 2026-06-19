# Authentication in kvads

**Status: 🚧 REST migration in progress (Boulder 17-3)**

This document is the **canonical reference** for authentication across the project. If you find yourself unsure which auth a controller uses or whether a test should send `Authorization: Bearer` or `X-API-KEY`, **read this first**.

---

## TL;DR — The Two Systems

| System | Header | Used For | Status |
|---|---|---|---|
| **API Key** | `X-API-KEY: kvads_<uuid>` | **REST** (HTTP endpoints) | ✅ **Target. All REST should migrate here.** |
| **JWT** | `Authorization: Bearer <jwt>` | GraphQL + legacy | ⚠️ **Phasing out of REST.** Kept for GraphQL. |

**Rule of thumb**: If a controller is `@Controller()` over HTTP REST routes → it **must** use `ApiKeyGuard`. If it's `@Resolver()` for GraphQL → it uses `JwtAuthGuard`.

---

## REST Controllers — Current State (Boulder 17-3)

| Controller | File | Guard | Decorator | Status |
|---|---|---|---|---|
| `InvitationController` | `src/auth/invitation/invitation.controller.ts` | `ApiKeyGuard` | `ApiKeyUser` | ✅ Migrated |
| `OrganizationController` | `src/auth/organization/organization.controller.ts` | `JwtAuthGuard` | `JwtUser` | ❌ **Not migrated — TODO** |
| `TeamController` | `src/auth/team/team.controller.ts` | `JwtAuthGuard` | `JwtUser` | ❌ **Not migrated — TODO** |
| `CustomRoleController` | `src/auth/customrole/customrole.controller.ts` | `JwtAuthGuard` | `JwtUser` | ❌ **Not migrated — TODO** |
| `ApikeyRestController` | `src/auth/apikey/apikey.rest.controller.ts` | (own auth) | n/a | ✅ N/A — manages API keys themselves |

### Why the migration matters

JWT in REST is the **old, broken pattern**. Reasons it's being phased out:
- JWT verification requires the same secret across all services — fragile in microservices
- JWT can't be revoked without short expiry + rotation complexity
- API keys are scoped (per-org, per-account), revocable, and validated via a single gRPC call to auth-service
- The whole point of Boulder 17-3 was to introduce `ApiKeyGuard` infrastructure — the migration is the **incomplete part**

### How to migrate a controller

1. Change import:
   ```ts
   // before
   import { JwtAuthGuard } from '../guards/jwt.guard';
   import { JwtUser } from '../decorators/jwt.decorator';

   // after
   import { ApiKeyGuard } from '../guards/apikey.guard';
   import { ApiKeyUser } from '../decorators/apikey.decorator';
   ```

2. Replace class-level `@UseGuards(JwtAuthGuard)` → `@UseGuards(ApiKeyGuard)`

3. Replace per-method `@JwtUser()` → `@ApiKeyUser()`

4. **Field renames** in the user object:
   - `JwtUser` → `{ sub, account, iat, exp }` (JWT payload fields)
   - `ApiKeyUser` → `{ organizationId, accountId, keyId }` (set by `ApiKeyGuard`)

5. If the controller passed `user.account` (or `user.sub`) as `accountId` in gRPC calls, replace with `user.accountId` from `ApiKeyUser`.

6. The `request['user']` object shape changes — update any code that reads it directly.

---

## e2e Test Auth Patterns

| Spec file | Sends | Why |
|---|---|---|
| `app.e2e-spec.ts` | (no auth) | Healthcheck only |
| `team.e2e-spec.ts` | `X-API-KEY` | Team REST uses `ApiKeyGuard` (after migration) |
| `customrole.e2e-spec.ts` | `X-API-KEY` | CustomRole REST uses `ApiKeyGuard` (after migration) |
| `organization.e2e-spec.ts` | `X-API-KEY` | Organization REST uses `ApiKeyGuard` (after migration) |
| `invitation.e2e-spec.ts` | `X-API-KEY` | Invitation REST uses `ApiKeyGuard` (already) |

### Helpers

- `apiKeyAuth(account: 'owner' \| 'user' = 'owner'): string` — returns plaintext `kvads_<uuid>`. Set in `X-API-KEY` header.
- `signAs(userId?): string` — returns `Bearer <jwt>`. Used for **legacy/GraphQL** tests only. **Do NOT use for REST.**
- `uniqueId(prefix)` — generates unique test IDs
- `waitForStack()`, `resolveTestAccountId()` — infra utilities

### Pre-seeded API keys (from `init-edgedb.sh`)

| Account | Key | SHA-256 |
|---|---|---|
| `owner` (test-user-1) | `kvads_f1e62311-187c-4e60-910e-cf0d13a1aaf2` | `d34025d152f609c33b91ecb6d190d72eb2f3caef2a26c1d837b282bb821c7302` |
| `user` (test-user-2) | `kvads_1a5505db-9049-4883-bd13-6a6bdd2bbf47` | `cf405dbd4772b13d6ab8745cbac2ae8f49a2c5b3866af4c4a522374908565aa1` |

---

## How the Guards Work

### `ApiKeyGuard` (new)
1. Reads `X-API-KEY` header
2. Calls `ApikeyGrpcService.validateKey(plaintextKey)` → gRPC to `auth-service`
3. auth-service SHA-256 hashes the key, queries `auth::ApiKey` by hash
4. On match: sets `request.user = { organizationId, accountId, keyId }`
5. On miss/exception: throws `UnauthorizedException` → 401

### `JwtAuthGuard` (legacy, for GraphQL only)
1. Reads `Authorization: Bearer <jwt>` header
2. Verifies JWT signature with `JWT_ACCESS_SECRET`
3. Sets `request.user = { sub, account, iat, exp }` (raw JWT payload)
4. Used by GraphQL resolvers and (currently) the 3 unmigrated REST controllers

---

## Migration Checklist (Boulder 17-3 completion)

- [x] `ApikeyGrpcService` + `ApiKeyGuard` + `ApiKeyUser` infrastructure (done in 17-3)
- [x] `InvitationController` migrated to `ApiKeyGuard`
- [x] `init-edgedb.sh` seeds 2 pre-active API keys
- [x] e2e spec files for invitation use X-API-KEY
- [ ] **`OrganizationController` → `ApiKeyGuard`**
- [ ] **`TeamController` → `ApiKeyGuard`**
- [ ] **`CustomRoleController` → `ApiKeyGuard`**
- [ ] e2e tests for team/customrole/organization all pass with X-API-KEY

---

## If You're an Agent Reading This

**The user has explained this architecture 5+ times. Do not propose rolling controllers back to JWT.** That is the wrong direction. If a test fails with 401, the fix is:
- Update the controller to use `ApiKeyGuard`, NOT
- Send `Authorization: Bearer` instead of `X-API-KEY`

The only legitimate uses of `signAs()` in e2e tests are for **GraphQL** endpoints (which don't exist yet) or for the existing legacy tests we haven't migrated.

When in doubt, ask before reverting auth direction.
