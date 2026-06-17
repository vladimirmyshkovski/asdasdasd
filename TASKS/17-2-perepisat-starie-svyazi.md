# Task #17.2: Переписать старые связи с account на organization

**Status**: In Progress
**Branch**: `feature/17-2-account-to-organization`
**Plan**: `.omo/plans/17-2-account-to-organization.md` (Phase 1 only)

---

## Description

Переписать старые связи с `account` на `organizationId`. Сделать Organization first-class citizen: всё создаётся под организацию, аутентификация меняется, models переименовываются.

**Scope**: ~413 occurrences across ~129 files. Rename applies to telegram-service + payment-service only. `auth/account.proto` untouched (user identity field).

---

## Phase 1: Rename (CURRENT — in plan)

**Plan**: `.omo/plans/17-2-account-to-organization.md`

Механическое переименование `account` → `organizationId`:
- Gel schema: telegram (3 types) + payment (1 type)
- Proto: 5 files (field numbers preserved)
- EdgeQL: ~8 query files + migration files
- TypeScript: ~20 files in api-gateway
- Gel migrations: 2 new (telegram + payment)

**12 implementation tasks + 4 final verification tasks.**

---

## Phase 2: API Key Infrastructure (FUTURE)

**Status**: Not started. Will be planned after Phase 1 merge.

Новая модель ApiKey + сервис для REST аутентификации через X-API-KEY.

### Scope
- **Gel model**: `ApiKey` type in auth-service (organization, key_hash, name, created_at, is_active)
- **Proto**: New `apikey.proto` with ApiKeyService RPCs (Create, Validate, Revoke, List)
- **auth-service**: ApiKeyService implementation (CRUD + validate, TDD)
- **api-gateway**: ApiKeyGuard (NestJS guard, extracts X-API-KEY header, calls auth-service gRPC)
- **REST controllers**: Replace `@UseGuards(JwtAuthGuard)` with `@UseGuards(ApiKeyGuard)`

### Key Decisions
- **ApiKey model**: minimal (5 fields only — no rotation, scoping, rate limiting)
- **Key generation**: `kvads_<uuid4>`, stored as SHA-256 hash, plaintext returned only on create
- **Guard flow**: X-API-KEY header → ValidateApiKey gRPC → attach organizationId to request
- **REST becomes stateless**: No JWT for REST endpoints, only API keys

### Estimated Tasks (~6)
1. ApiKey Gel model (auth-service)
2. ApiKey proto definition
3. ApiKey EdgeQL queries
4. ApiKeyService implementation (auth-service)
5. ApiKeyGuard + gRPC client (api-gateway)
6. REST controllers switch to ApiKeyGuard

---

## Phase 3: GraphQL Org Context (FUTURE)

**Status**: Not started. Will be planned after Phase 2 merge.

OrgGuard для GraphQL: organizationId из URL path `/org/{orgId}/...`.

### Scope
- **OrgGuard**: NestJS guard extracting `orgId` from URL path, verifying user membership via auth-service gRPC
- **@CurrentOrg() decorator**: Inject organizationId into GraphQL resolvers
- **Resolver updates**: Replace `accountId` from `@CurrentUser()` with `organizationId` from `@CurrentOrg()`

### Key Decisions
- **OrgGuard flow**: URL path `/org/{orgId}/...` → extract orgId → call `getOrganizationsByAccountId(userId)` → check membership → attach organizationId to context
- **JWT stays**: User identity via JWT, org context from URL path (complementary, not replacement)
- **No new RPC needed**: `getOrganizationsByAccountId` is an existing auth sub-domain method
- **Frontend separate**: Dashboard migration to `/org/{orgId}/...` URL is a separate task

### Estimated Tasks (~2)
1. OrgGuard + @CurrentOrg() decorator + context provider
2. GraphQL resolvers update for org context

---

## Notes

- Auth sub-domain (org/member/team) keeps `account` as user identity — NOT renamed
- `auth/account.proto` is NEVER touched
- Each phase = separate branch + separate PR
- Frontend URL changes are out of scope for all 3 phases
