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

The service is an internal, trusted-hop service: it does not authenticate callers. The
gateway is the enforcement point and must pass the account/organization it already
authorized against the resource:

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

Each domain returns `{ success }` or `{ error: { code, message } }` with a per-domain
`*ServiceErrorCode` enum. The gateway maps codes to HTTP status (400/403/404/409/410/502).
Unhandled exceptions are translated by `GlobalRpcExceptionFilter` to gRPC `INTERNAL` and
logged; `RpcException` instances keep their status code.

## Backward compatibility

- Adding a field: use a new field number, never renumber or reuse one. New fields must be
  optional with a safe default (empty string / false / 0).
- Removing a field or RPC: announce in the PR, keep the field reserved for two minor
  releases (`reserved <number>; reserved "<name>";`), then drop it.
- Enum values are append-only; consumers must tolerate unknown values.
- Changing semantics of an existing field is a breaking change: add a new field instead.
