# auth-service Readiness Re-audit — 2026-12-09

**Scope:** `apps/backend/auth-service/` + its gateway surface `apps/backend/api-gateway/src/auth/`.
Follow-up to [`auth-service-honest-audit-2026-12-08.md`](./auth-service-honest-audit-2026-12-08.md)
(49/100, 6 T1). Closes the T1 wave shipped in #179, #180, #181 and this PR (#182).

**Method:** re-read the closed paths against the code (gateway controllers/resolvers, auth-service
services/providers, EdgeQL, e2e), then re-score the same 21 sections. No inflation: sections that
did not change keep their previous score, and the total only reflects what landed.

**Headline:** **65/100, 0 open T1 (6 closed), ❌ NOT production-ready (below 85).**
Every cross-tenant write/delete and the public PII lookups are closed and covered by e2e. The
remaining gap is the T2/T3 backlog: service-level authorization is still delegated to the gateway
by design, there are no auth-service unit/integration tests, and the operational surface
(health check, graceful shutdown, TLS, config fail-fast, metrics) is unchanged.

---

## T1 closure

| ID | Closed in | Evidence |
|---|---|---|
| **T1-AS-1** | PR #223 | `POST /auth/members`, `/teams`, `/customroles`, `/invitations` assert the caller's permission against the **body** organization (`assertPermission`); auth-service verifies `roleId` belongs to that organization before writing. No more role-by-id from another tenant. |
| **T1-AS-2** | PR #223 | `PATCH /auth/organizations/:id`, `DELETE …/:id`, `POST …/:id/soft-delete` load the organization, run `assertPermission(…, id, 'OrgChangeRoles')`, and only then call the RPC. A foreign org id yields 403. |
| **T1-AS-3** | PR #223 | API-key create/list/revoke run `assertPermission` against `body.organizationId` / `query.organizationId` with the JWT account; the service mints and revokes inside that org only. |
| **T1-AS-4** | PR #226 (this) | `GET /auth/members/:id` and `GET /auth/invitations/:id` lost `@Public()`; both require an API key bound to the resource organization and return 404 (not 403) for another org's id. The pre-auth acceptance flow keeps `GET /auth/invitations/by-token/:token`. e2e: no key → 401, foreign id → 404. |
| **T1-AS-5** | PR #224 | `POST /auth/invitations/accept` is `@Public()` + JWT (`@HttpCode(200)`), takes the account from the token, inserts the `Member` with the invitation role, and marks the invitation accepted in one transaction. Expired/consumed invitations map to 409/410, not 500. `invitation.e2e-spec.ts` is unskipped (7 tests). |
| **T1-AS-6** | PR #225 | All seven mutations are real or honest: `updateMember`, `deleteMember`, `updateTeam`, `deleteTeam`, `updateCustomRole`, `deleteCustomRole`, `revokeInvitation` write/delete in the resource org; `updateAccount` returns gRPC `UNIMPLEMENTED` / HTTP 501. e2e asserts persistence (GET after delete → 404, role change visible, revoke → 404, in-use role delete → 400). |

Cross-tenant e2e now exists (`multi-tenant.e2e-spec.ts`): 21 tests covering member / team / role /
invitation / API-key / organization mutations across two tenant keys, plus the persistence checks.
Local `pnpm test:e2e:local`: 20/20 suites, 241 passed, 1 pre-existing skip.

---

## §1-21 scoring (backend-service weights, 100 pt)

| § | Section | Weight | Score | Δ | Evidence / gap |
|---|---|---:|---:|---:|---|
| 1 | Type Safety | 6 | 5 | 0 | Unchanged: generated proto + EdgeQL types, no `throw new Error`; `catch {}` still drops the error value in ~30 handlers. |
| 2 | HTTP/gRPC infrastructure | 5 | 2 | 0 | Still no `grpc.health.v1`, no graceful shutdown hooks, hardcoded listen address. |
| 3 | Authorization | 12 | 10 | +8 | Every mutating gateway route now asserts a permission against the **resource** organization (member/team/role/invitation/org/API-key), and invitation accept is token-proof + JWT. −2: enforcement remains gateway-only (service trusts internal callers), and there is no dedicated `OrgUpdate`/`OrgDelete`/`ApiKeyManage` permission — `OrgChangeRoles` is reused. |
| 4 | Rate limiting | 4 | 2 | 0 | Per-endpoint `@Throttle` still only on API-key create/revoke. |
| 5 | Security headers | 4 | 2 | 0 | No TLS/mTLS on the gRPC port. |
| 6 | Input validation | 6 | 4 | +1 | Role-org ownership, required ids and org presence are now checked in member/team/role/invitation services. Still no email/name length or enum validation. |
| 7 | Error handling & observability | 6 | 3 | +1 | `RpcException` with gRPC codes added on the new not-found/unimplemented paths; every `catch` is still empty, `console.error` ×4 remains in invitation, no Sentry/metrics for RPC errors. |
| 8 | API documentation | 4 | 2 | 0 | Protos only; no per-domain gRPC docs. |
| 9 | Testing | 8 | 5 | +3 | `invitation.e2e-spec.ts` unskipped (7 tests), `multi-tenant.e2e-spec.ts` (21 tests), persistence assertions replace HTTP-200-only checks. Still zero auth-service unit/integration tests. |
| 10 | Dependencies | 3 | 1 | 0 | Cache-manager / CLI version drift unchanged, unused posthog/novu/ioredis wiring. |
| 11 | Configuration | 4 | 1 | 0 | No env schema/fail-fast; `MESSAGE_SERVICE_*` names for auth settings. |
| 12 | Architectural patterns | 7 | 5 | +1 | Stub services are now real implementations; controller → service → provider stays clean. −2: `createTeam` still attributes creation to the org's first member, providers repeat the try/catch envelope. |
| 13 | Documentation | 3 | 2 | 0 | `AGENTS.md` + `docs/auth/PERMISSIONS.md` only. |
| 14 | Migration / BC | 4 | 2 | 0 | 21 linear migrations; no proto BC policy. |
| 15 | CI & quality gates | 4 | 2 | 0 | CI e2e still runs pre-built `latest` images (KNOWN_ISSUES #1); the local compose now rebuilds auth from source, but that is not the CI path. |
| 16 | gRPC handler hygiene | 6 | 3 | +1 | `RpcException` codes on the new failure paths; no deadlines, no failure logging. |
| 17 | Webhook signature | 4 | 4 | 0 | N/A. |
| 18 | Financial precision | 4 | 4 | 0 | N/A. |
| 19 | Queue idempotency | 3 | 3 | 0 | N/A. |
| 20 | Database-per-Service | 1 | 1 | 0 | Dedicated schema + 21 migrations. |
| 21 | Multi-tenancy safety | 2 | 2 | +2 | 21 cross-tenant e2e tests; every mutation is org-scoped. |
| | **Total** | **100** | **65** | **+16** | Threshold ≥85 + T1 clean → **T1 met, score not met**. |

> Arithmetic note: the 2026-12-08 table's section scores sum to 48, while its total row
> printed 49. This re-audit reports the arithmetic sum of the section scores (65), so the
> per-section deltas above sum to +17 against the previous section scores (+16 against the
> printed 49). The readiness verifier compares the headline score only (49 → 65, no
> regression).

---

## Remaining backlog (ordered by point potential)

| # | Item | § | Points |
|---|---|---|---|
| R-1 | Add `grpc.health.v1` health check + graceful shutdown (`enableShutdownHooks`), config-driven listen address | 2 | +2…3 |
| R-2 | Service-level authorization for mutating RPCs (or a signed internal-context header) so the service does not trust `organizationId` from any caller; add `OrgUpdate`/`OrgDelete`/`ApiKeyManage` permissions instead of reusing `OrgChangeRoles` | 3 | +2 |
| R-3 | Per-endpoint throttles for the sensitive auth mutations (org delete, member delete, key revoke, invitation revoke) | 4 | +1…2 |
| R-4 | Log every caught error; replace `console.error`; Sentry capture + `kvads_auth_service_*` metrics | 7 | +2…3 |
| R-5 | Auth-service unit/integration tests: 7 domains × (success, provider error, tenant miss) | 9 | +1…3 |
| R-6 | Config fail-fast schema; rename `MESSAGE_SERVICE_*`; default ports | 11 | +2…3 |
| R-7 | `createTeam` attribution from the calling member (needs caller account in the proto request) | 12 | +1 |
| R-8 | gRPC per-domain docs + proto BC policy | 8/13/14 | +1…2 |
| R-9 | Align dependency stack (`@nestjs/cli` 9→11, cache-manager), remove unused posthog/novu/ioredis wiring | 10 | +1…2 |
| R-10 | Make CI e2e build the branch image instead of pulling `latest` (KNOWN_ISSUES #1) | 15 | +2 |
| R-11 | Dead `CacheModule`/`CacheInterceptor`, `permission as any`, audit-log coverage beyond org create, TLS/mTLS | T3 | +0…2 |

The full list lives in the JSON scoreboard as `t3_backlog`; the old T2 items T2-1, T2-2, T2-4,
T2-5, T2-7, T2-10 are closed by this wave. T2-3 (`listOrganizations` still returns an empty list)
is the one functional stub left and is not security-relevant.

**Verdict:** the six T1 blockers and their cross-tenant test coverage are closed. At 65/100 the
service is a normal T2-hardening target, not a leak; it needs the backlog above before it can
claim ≥85.
