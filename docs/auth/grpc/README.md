# auth-service gRPC contracts

Source of truth: `libs/proto/src/source/proto/auth/*.proto`. Generated TypeScript
(`*.pb.ts`) is committed; `pnpm --filter @kvads/proto generate:proto:auth` regenerates it.
The service registers the package `auth` plus the standard `grpc.health.v1` package.

| Package / file | Service | Owns |
|---|---|---|
| `auth/account.proto` | `AccountService` | `GetCurrentAccount`, `UpdateAccount` |
| `auth/organization.proto` | `OrganizationService` | organizations, membership, `checkPermission`, `leaveOrganization`, soft delete |
| `auth/team.proto` | `TeamService` | teams and team memberships |
| `auth/member.proto` | `MemberService` | members (account ↔ organization ↔ role) |
| `auth/customrole.proto` | `CustomRoleService` | custom roles and permission arrays |
| `auth/invitation.proto` | `InvitationService` | invitations and acceptance |
| `auth/apikey.proto` | `ApiKeyService` | API-key mint / list / revoke / validate |
| `grpc.health.v1` (`proto/health.proto`) | `Health` | `Check` (k8s probe); `Watch` is declared for protocol compatibility |

## Tenant contract

The service is an internal, trusted-hop service: it does not authenticate a
user, and the gateway is the authorization point. For every RPC whose request
carries an `organizationId`, the gateway signs the org it authorized in the
`x-internal-context` metadata (HMAC-SHA256 over `{ organizationId, exp }`, TTL
60 s, shared `INTERNAL_CONTEXT_SECRET`). `InternalContextInterceptor` rejects an
org-scoped RPC without a valid token with `PERMISSION_DENIED` and overwrites the
payload value with the signed one. Requests that carry no org (account, health,
invitation-by-token) are not signature-verified.

The gateway must pass the account/organization it already authorized against the
resource:

- mutations on an existing resource: the gateway loads the resource, calls
  `assertPermission(account, resource.organizationId, permission)`, then forwards that
  `organizationId`;
- create operations: the gateway asserts against the body organization and forwards the
  caller `accountId` (for example `CreateTeamRequest.accountId`);
- `checkPermission` is the only read used for authorization and takes an explicit
  `accountId` + `organizationId`.

Any new mutating RPC must take `organizationId` (and `accountId` when it attributes the
write to a member) so the gateway can scope it without a second lookup.

## Error model

Business failures keep the envelope: each domain returns `{ success }` or
`{ error: { code, message } }` with a per-domain `*ServiceErrorCode` enum, and the
gateway maps codes to HTTP status (400/403/404/409/410/502). The envelope is the
documented gRPC convention (`docs/AGENT_IMPLEMENTATION_GUIDE.md` → REST Response
Convention), not an HTTP status copy.

Infrastructure failures (DB down, unexpected crash) are raised as
`RpcException` with gRPC `INTERNAL` through `common/rpc-error.ts`, so clients can
tell them apart from a business error. `GlobalRpcExceptionFilter` logs and
normalizes anything still unhandled; `RpcException` codes pass through,
`INTERNAL` and unhandled errors are also reported to Sentry (no-op without a
DSN).

## Observability

- `kvads_auth_service_rpc_total{method,result}` counts every answered RPC
  (`result=success|error`), including rejections from the deadline and
  internal-context interceptors.
- Set `AUTH_METRICS_PORT` to serve the Prometheus registry on
  `:PORT/metrics`; unset means no listener. Internal port, unauthenticated —
  scrape it like api-gateway `/metrics`, never expose it publicly.
- The gateway forwards the request `x-request-id` on every auth call; auth
  error logs and Sentry events carry it, so a gateway error can be matched to
  the auth-side cause.

## Transport security

The port can terminate mTLS (server certificate plus a required client
certificate). See [`docs/grpc-mtls.md`](../../grpc-mtls.md) for the env vars,
dev/CI certificate generation and the health-probe caveat.

## Deadlines

- gateway → auth: every auth gRPC client is wrapped with `withGrpcDeadline`
  (`api-gateway/src/common/grpc/`), default 10 s, override with
  `GRPC_CALL_DEADLINE_MS`; the same wrapper appends the signed
  `x-internal-context` when the request carries an org;
- the service honors the incoming deadline (`GrpcDeadlineInterceptor`): an
  already-expired call is rejected before any DB work, and a handler that
  outlives the deadline is answered with `DEADLINE_EXCEEDED`. Work already in
  flight is not cancelled.

## Backward compatibility

- Adding a field: use a new field number, never renumber or reuse one. New fields must be
  optional with a safe default (empty string / false / 0).
- Removing a field or RPC: announce in the PR, keep the field reserved for two minor
  releases (`reserved <number>; reserved "<name>";`), then drop it.
- Enum values are append-only; consumers must tolerate unknown values.
- Changing semantics of an existing field is a breaking change: add a new field instead.
