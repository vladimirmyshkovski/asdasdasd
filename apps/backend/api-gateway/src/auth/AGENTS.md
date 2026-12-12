# AGENTS.md — api-gateway auth domain

## OVERVIEW

Identity surface of the gateway: account, organization, team, member,
custom role, invitation, API key. Every call forwards to auth-service over
gRPC (`@kvads/proto` auth contracts); no auth state is stored here. Two
independent surfaces coexist — REST for third-party/API-key clients and
GraphQL for the Astro app. Read the root `../AGENTS.md` first.

## STRUCTURE

```
auth/
├── account/       # current account (JWT only)
├── apikey/        # key mint/list/revoke; REST + GQL + ApiKeyGuard
├── customrole/    # custom roles + permission arrays
├── invitation/    # invite, accept (public), revoke
├── member/        # membership + role changes
├── organization/  # org CRUD, checkPermission, leave
├── team/          # teams and team membership
├── decorators/    # @Public, @RequirePermission, @GqlUser, @ApiKeyUser
├── guards/        # jwt, apikey, gql, permission + assertPermission
└── types/         # jwt-user.payload, api-key-user.payload
```

## GUARD MATRIX

| Surface | Guard | Notes |
|---|---|---|
| REST `organization`, `team`, `member`, `customrole` | class-level `@UseGuards(ApiKeyGuard)` | `Authorization: X-API-KEY <key>`; key org = caller org |
| REST `account`, `apikey` | class-level `@UseGuards(JwtAuthGuard)` | `Authorization: Bearer <jwt>` |
| REST destructive methods | `@UseGuards(ApiKeyGuard, PermissionGuard)` + `@RequirePermission('OrgChangeRoles' \| 'OrgInvite' \| 'OrgRemoveMember')` | method level, on top of the class guard |
| REST `invitation` accept / by-token | `@Public()` / `@UseGuards(JwtAuthGuard)` | accept takes the account from the JWT |
| Any REST method marked `@Public()` | none | only `getTeam`, `getCustomRole`, invitation-by-token today — never add one without a review |
| GraphQL resolvers | `@UseGuards(GqlAuthGuard)` per method | user via `@GqlUser()`; class-level guards are not used |

`GqlThrottlerGuard` is a global `APP_GUARD` (100 req/60 s). Auth routes carry
explicit `@Throttle`: 10 req/60 s for mutations, 60 req/60 s for reads,
20 req/60 s for invitation-by-token.

## TENANCY — THE RULE THAT MATTERS

`assertPermission(organizationService, accountId, organizationId, permission)`
(`guards/assert-permission.helper.ts`) must receive **the organization of the
resource being mutated**, never the caller's API-key organization. Passing the
caller's org lets a key from org A act on org B. Permission names and the
endpoint matrix live in [`docs/auth/PERMISSIONS.md`](../../../../docs/auth/PERMISSIONS.md).

## ERRORS

- Controllers/resolvers have **no try/catch** around service calls. A gRPC
  error is mapped by the sub-resource helper (`getTeamServiceError`,
  `getMemberServiceError`, `getOrganizationServiceError`, `getInvitationServiceError`,
  `getCustomRoleServiceError`, `getApikeyServiceError`, `getAccountServiceError`)
  into a NestJS `HttpException` / `GraphQLError`.
- Unknown / `UNRECOGNIZED` codes become 502 (REST) so a downstream crash is
  never reported as a client error. Message fallback lives in the same helper.
- `AllExceptionsFilter` formats the HTTP body and attaches `x-request-id`.

## CLIENTS AND TRANSPORT

Each submodule registers only the client options it needs in
`ClientsModule.register([...])` from `src/common/options`; the option name is
the proto service name. In `onModuleInit` the proxy is wrapped with
`withGrpcDeadline(...)` (`common/grpc/with-grpc-deadline.helper.ts`):
a 10 s deadline (`GRPC_CALL_DEADLINE_MS`) plus the gateway-signed
`x-internal-context` when the call is org-scoped. Do not call the raw client.
The auth channel can run mTLS — env contract in
[`docs/grpc-mtls.md`](../../../../docs/grpc-mtls.md).

## WHERE TO LOOK

- payload types: `types/jwt-user.payload.ts`, `types/api-key-user.payload.ts` — never `any` from `req.user`;
- decorators: `decorators/index.ts` (`@Public`, `@RequirePermission`, `@GqlUser`, `@ApiKeyUser`);
- guards: `guards/index.ts`;
- e2e: `apps/backend/api-gateway/test/{auth-guard,multi-tenant,organization,organization-lifecycle,team,member,customrole,invitation,apikey}.e2e-spec.ts`.

## ANTI-PATTERNS

- Don't put `JwtAuthGuard` on an API-key route or vice versa; check the matrix above.
- Don't assert permissions against the caller's API-key org (see TENANCY).
- Don't add try/catch that re-throws a raw gRPC error; extend the helper.
- Don't add a REST endpoint to a GQL-only sub-resource, or the reverse.
- Don't log tokens, API keys, invitation tokens, or full request bodies.

## COMMANDS

```bash
pnpm --filter @kvads/api-gateway build
pnpm --filter @kvads/api-gateway test          # unit
pnpm test:e2e:local:teardown                   # auth e2e needs the full stack
```
