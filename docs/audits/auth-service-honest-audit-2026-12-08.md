# auth-service Honest Audit — 2026-12-08

**Scope:** `apps/backend/auth-service/` — 64 src files, 7 proto domains (`account`, `apikey`,
`customrole`, `invitation`, `member`, `organization`, `team`), 38 EdgeQL queries, 21 Gel
migrations, `dbschema/auth.esdl`.
**Cross-reference:** `apps/backend/api-gateway/src/auth/` (guards + REST/GQL surface). The
service implements no authorization by design ("trusted inter-service"), so the gateway is
the only enforcement point — and its enforcement is incomplete. Both sides are scored
together where the hole spans them.

**Method:** grep + targeted reads across every controller, service, db.provider, EdgeQL
query, schema, `main.ts`, `app.module.ts`, Dockerfile, proto files, gateway auth controllers
and guards, e2e suites. No code changes in this audit.

**Headline:** **49/100, 6 Tier-1 blockers (3 critical). NOT production-ready.**
The persistence layer is the strongest part of the service (typed EdgeQL, 21 migrations,
correct `checkPermission` query, audit-log table). The authorization contract it assumes is
never fulfilled: request-supplied `organizationId` / `accountId` / `roleId` are trusted
everywhere, and several controllers have no permission guard at all. This is the same class
of hole that PR #217 closed in telegram-service, but wider.

---

## T1 — blocking

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| **T1-AS-1** | CRITICAL | **Cross-tenant member injection → full org takeover.** `POST /auth/members` takes `organizationId`, `accountId`, `roleId` from the request body. `PermissionGuard` checks the caller's permission against the `X-Org-Id` **header** (client-controlled), not the payload org. `addMember.edgeql` inserts the role by id without verifying it belongs to that org. `checkPermission.edgeql` grants on `role.permissions`, so a role carrying `Owner` from the attacker's own org becomes `Owner` inside the victim org. Any user who owns any org (i.e. every registered user) can grant themselves Owner of any other org in one request. | `api-gateway/src/auth/member/member.controller.ts:77-89`, `guards/permission.guard.ts:65-68`, `member.service.ts:36-41`, `dbqueries/member/addMember.edgeql`, `dbqueries/organization/checkPermission.edgeql` |
| **T1-AS-2** | CRITICAL | **Organization update/delete has no authorization.** `PATCH /auth/organizations/:id`, `DELETE /auth/organizations/:id` and `POST /auth/organizations/:id/soft-delete` are protected only by the class-level `ApiKeyGuard` (identity of *some* tenant). No `PermissionGuard`, no `@RequirePermission`. The service mutates/deletes by `id` alone. `deleteOrganizationById.edgeql` hard-deletes TeamMember → Team → Invitation → ApiKey → Member → CustomRole → Organization. Any tenant's API key can rename, soft-delete, or permanently destroy any other tenant's organization and all its data. | `organization.controller.ts:169-249`, `organization.service.ts:266-325`, `dbqueries/organization/deleteOrganizationById.edgeql`, `softDeleteOrganization.edgeql` (no membership predicate) |
| **T1-AS-3** | CRITICAL | **API-key endpoints are not org-scoped.** `POST /api-keys` takes `organizationId` from the body and `accountId` from the JWT; no membership check anywhere. The minted key is then validated by `validateApiKey` and grants that organization via `ApiKeyGuard`. Any authenticated user can mint a working key for any known org id. `GET /api-keys?organizationId=…` likewise lists any org's key names/prefixes, and revoke trusts the body org. | `api-gateway/src/auth/apikey/apikey.rest.controller.ts:70-129`, `apikey.service.ts:47-75`, `dbqueries/apikey/createApiKey.edgeql`, `validateApiKey.edgeql` |
| **T1-AS-4** | HIGH | **Unauthenticated PII disclosure.** `GET /auth/members/:id` is `@Public()` and returns account email, role name and full permission array, plus organization. `GET /auth/invitations/:id` is `@Public()` and returns the invitee's email, org and role. `GET /auth/teams/:id` exposes team metadata. UUID ids are the only protection. | `member.controller.ts:95-107`, `invitation.controller.ts:105-115`, `team.controller.ts:85-96` |
| **T1-AS-5** | HIGH | **Invitation acceptance is broken twice.** (a) The route requires `OrgInvite` via `PermissionGuard` → a non-member invitee always gets 403; (b) the service only flips `accepted = true` and never inserts a `Member`, so even a permitted caller consumes the token without joining. The request has no `accountId` at all. `invitation.e2e-spec.ts` is `describe.skip`ped, hiding the hole. | `invitation.controller.ts:157-170`, `invitation.service.ts:244-310`, `dbqueries/invitation/acceptInvitation.edgeql`, `api-gateway/test/invitation.e2e-spec.ts:6` |
| **T1-AS-6** | HIGH | **Silent no-op mutations return success.** `updateMember`, `deleteMember`, `updateTeam`, `deleteTeam`, `deleteCustomRole`, `revokeInvitation` and `updateAccount` validate the id and return `{ success }` without touching the database (explicit `// Placeholder` / `// For now` comments). Offboarding a member, revoking an invitation or deleting a role silently does nothing while the API reports success — a security-relevant data-integrity failure. `updateCustomRole` writes permissions but silently drops the requested name. | `member.service.ts:154-226`, `team.service.ts:166-218`, `role.service.ts:166-225`, `invitation.service.ts:326-350`, `auth.service.ts:63-77`, `dbqueries/customrole/updateCustomRoleById.edgeql` |

---

## §1-21 scoring (backend-service weights, 100 pt)

| § | Section | Weight | Score | Evidence / gap |
|---|---|---:|---:|---|
| 1 | Type Safety | 6 | 5 | Generated proto + EdgeQL types, no `throw new Error`, one `as any` (`organization.service.ts:254`) and one `as never` plan cast. −1: `catch {}` drops the error value in ~30 handlers. |
| 2 | HTTP/gRPC infrastructure | 5 | 2 | gRPC microservice. No `grpc.health.v1` health check, no graceful shutdown hooks, listen address hardcoded (`main.ts:55`). |
| 3 | Authorization | 12 | 2 | **BLOCKING.** `checkPermission` query is correct, but enforcement exists on only ~8 gateway routes; org + team + apikey routes have none, and the guard's org comes from an `X-Org-Id` header rather than the resource. See T1-AS-1..3. |
| 4 | Rate limiting | 4 | 2 | Per-endpoint `@Throttle(10/60s)` only on API-key create/revoke; everything else rides the gateway's global bucket. Nothing at service level. |
| 5 | Security headers | 4 | 2 | N/A over gRPC, but no TLS/mTLS on the service port (`0.0.0.0:4001`). |
| 6 | Input validation | 6 | 3 | Required-field checks and a UUID regex in invitation only. No UUID/email/enum/length validation elsewhere; `Permission` strings are cast blindly (`as any`). |
| 7 | Error handling & observability | 6 | 2 | Consistent proto error envelopes, but every `catch` is empty — failures vanish silently. `console.error` ×4 in invitation, no Sentry capture for RPC errors, no metrics, no correlation id. |
| 8 | API documentation | 4 | 2 | 7 proto files are the only contract docs; no per-domain gRPC READMEs, no JSDoc on services. |
| 9 | Testing | 8 | 2 | One unit spec (`mockPlanProvider.spec.ts`, 3 assertions). Gateway e2e: org 6, lifecycle 4, member 5, team 5, customrole 10, auth-guard 2; invitation skipped. Team update/delete tests assert only HTTP 200 and pass over the no-op stubs. |
| 10 | Dependencies | 3 | 1 | `cache-manager@7` + `cache-manager-redis-yet@5` (expects cache-manager 5) + `@nestjs/cache-manager@3` (cache-manager 5 peer); `@nestjs/cli@9` against Nest 11; unused `posthog`/`novu`/`ioredis` wiring. |
| 11 | Configuration | 4 | 1 | No env schema/fail-fast. `config.ts` names auth settings `MESSAGE_SERVICE_HOST/PORT`; no defaults. Missing env vars surface as runtime `NaN`/undefined. |
| 12 | Architectural patterns | 7 | 4 | Clean controller → service → db.provider separation, generated EdgeQL client, DI per domain. −3: 7 providers repeat the same try/catch envelope boilerplate; several services are stubs; `createTeam` attributes creation to the org's *first* member (`team.service.ts:33`). |
| 13 | Documentation | 3 | 2 | `AGENTS.md` (80 lines) + `docs/auth/PERMISSIONS.md`. No gRPC per-domain docs, no stub inventory. |
| 14 | Migration / BC | 4 | 2 | 21 migrations, clean chain; no documented proto BC policy for the 7 domains. |
| 15 | CI & quality gates | 4 | 2 | Image build + repo lint run; E2E in CI runs **pre-built `latest` images** (KNOWN_ISSUES #1), so auth e2e does not exercise branch code. |
| 16 | gRPC handler hygiene | 6 | 2 | No `RpcException`/gRPC status codes, no deadlines, no logging on failure paths; envelope errors are consistent but infrastructure failures are indistinguishable from business errors. |
| 17 | Webhook signature | 4 | 4 | N/A — no webhooks. |
| 18 | Financial precision | 4 | 4 | N/A — no monetary fields. |
| 19 | Queue idempotency | 3 | 3 | N/A — no queues/consumers. |
| 20 | Database-per-Service | 1 | 1 | Dedicated `dbschema/auth.esdl` + 21 migrations, own Gel client. |
| 21 | Multi-tenancy safety | 2 | 0 | 0 cross-org tests; live cross-org write/delete paths (T1-AS-1..3). |
| | **Total** | **100** | **49** | Threshold ≥85 + T1 clean → **not met**. |

---

## T2 — scored backlog

| # | Item | File(s) |
|---|---|---|
| T2-1 | Validate that `roleId` belongs to `organizationId` in member create/update and invitation create; derive `accountId` from the auth context instead of the request body | `member.service.ts`, `invitation.service.ts`, `dbqueries/*` |
| T2-2 | Implement the seven stub RPCs (or return `UNIMPLEMENTED` instead of fake success): member update/delete, team update/delete, role delete, invitation revoke, account update | `*.service.ts` |
| T2-3 | Implement `listOrganizations` — currently returns `{ organizations: [], total: 0 }` although `getOrganizationsByAccount` exists and is generated | `organization.service.ts:162` |
| T2-4 | Guard org/team/apikey routes with `PermissionGuard` + resource-scoped permissions (`OrgChangeRoles`, new `Team*`, `ApiKey*`); compare path/body org with the key's org | `organization.controller.ts`, `team.controller.ts`, `apikey.rest.controller.ts` |
| T2-5 | Remove `@Public()` from member/invitation/team `getById`; require key + org match or return a projection without PII | same controllers |
| T2-6 | Fix `createTeam` attribution: use the calling member, not `findFirstMemberByOrgId` | `team.service.ts:33` |
| T2-7 | Persist `name` in `updateCustomRoleById`; validate permissions against the enum before the query | `role.service.ts`, `dbqueries/customrole/updateCustomRoleById.edgeql` |
| T2-8 | Log every caught error (`logger.error`) and capture RPC failures in Sentry; drop the `console.error` calls | all services, `main.ts` |
| T2-9 | Add service-level unit/integration tests for the 7 domains (success + provider error + tenant-miss) and unskip `invitation.e2e-spec.ts` | `auth-service/test/`, `api-gateway/test/invitation.e2e-spec.ts` |
| T2-10 | Replace the cross-org e2e gap: 2 orgs, attempt member create / org patch / org delete / apikey mint across them, expect 403/404 | `api-gateway/test/multi-tenant.e2e-spec.ts` (new) |

## T3 — tracked, not blocking

- `CacheModule` + `CacheInterceptor` in `app.module.ts:54` is dead config: for gRPC `trackBy()` returns `undefined` (no `@CacheKey`), the interceptor short-circuits, yet a Redis connection is opened. Remove it or annotate explicit cache keys.
- Hardcoded `url: '0.0.0.0:4001'` and `MESSAGE_SERVICE_*` config names.
- Unused `PostHogModule` / `NovuModule` / `ioredis` wiring in an auth service.
- `permission as any` cast in `checkPermission`.
- Dependency alignment (`@nestjs/cli` 9 → 11, cache-manager stack).
- Add `grpc.health.v1` health check (telegram-service #172 pattern).
- Per-domain gRPC docs (`docs/auth/grpc/`) matching `docs/telegram/grpc/`.
- Extend `audit_log` coverage beyond organization create (member, role, key, invitation events).

---

## What is already good

- Typed persistence: 38 generated EdgeQL queries with explicit return types; no string-concatenated SQL.
- `checkPermission.edgeql` is correct: membership + `Owner` sentinel + permission match, no role-name assumptions.
- API keys: 128-bit random plaintext (`kvads_` + UUIDv4), SHA-256 at rest, timing-safe comparison.
- `leaveOrganization` is the one ownership-aware path (Owner + sole member → soft-delete; Owner + others → `TRANSFER_REQUIRED`; member → remove own link).
- 21 linear migrations; `AuditLogEntry` schema with org/actor indexes exists.
- Error enums are per-domain in proto, so the gateway maps failures deterministically.
- Dockerfile builds a self-contained, non-root-capable runtime image; CI builds it on every auth change.

## Recommended fix order

1. **T1-AS-1, T1-AS-2, T1-AS-3** — one PR: service-level tenant scoping (`accountId`/`orgId` from the caller, verify membership + permission inside the service for mutating RPCs) + gateway routes compare `X-Org-Id`/body org with the authenticated org. Add the cross-tenant e2e (T2-10) in the same PR.
2. **T1-AS-5** — invitation acceptance: add `accountId` to the proto request, guard the accept route with `@Public` + token proof (or drop the permission guard), insert the `Member` from the invitation's role, unskip e2e.
3. **T1-AS-6** — implement or `UNIMPLEMENTED` the seven stubs; tests must assert persistence, not just 200.
4. **T1-AS-4** — remove `@Public` from the three `getById` routes.
5. T2-8/9 then the remaining T2 items.

Re-audit after steps 1-4; the projected ceiling with T1 clean and §3 at 10/12 is ~62 before the T2 backlog lands, so several T2 items are needed to reach 85.
