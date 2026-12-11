# Task #207: Telegram GQL permission parity

**Status**: In Progress
**Branch**: `feature/207-telegram-gql-permissions`
**Depends on**: #202 (REST negative tests), #204 (Swagger), #206 (subdomain map)

---

## Problem

The telegram GraphQL resolvers authenticate with `GqlAuthGuard` only. The REST
twins already enforce `TelegramApp*` / `TelegramChannel*` via `PermissionGuard`,
so any authenticated account can create or delete apps and channels over GQL
without holding the role permission — REST and GQL disagree on authorization
for the same domain.

## Scope

Add `PermissionGuard` + `@RequirePermission(...)` to the root mutations and
queries of:

| Resolver | Method | Permission |
| --- | --- | --- |
| `app.resolver.ts` | `createTelegramApp` | `TelegramAppCreate` |
| | `sendCodeById`, `verifyCodeById`, `deactivateById` | `TelegramAppUpdate` |
| | `getAdminedPublicChannelsById`, `getTelegramAppById`, `getTelegramAppsByAccount`, `getTelegramAppsCountByAccount` | `TelegramAppRead` |
| | `deleteTelegramAppById` | `TelegramAppDelete` |
| `channel.resolver.ts` | `createTelegramChannels` | `TelegramChannelCreate` |
| | `updateTelegramChannelById` | `TelegramChannelUpdate` |
| | `deleteTelegramChannelById` | `TelegramChannelDelete` |
| | `getTelegramChannelById`, `getTelegramChannelsByAccount`, `getTelegramChannelsCountByAccount` | `TelegramChannelRead` |
| `auth.resolver.ts` | `sendCodeById`, `verifyCodeById` | `TelegramAppUpdate` |
| `legacyauth.resolver.ts` | `sendCodeByAppId`, `verifyCodeByAppId` | `TelegramAppUpdate` |

Field resolvers stay on `GqlAuthGuard`: they are reachable only through a
guarded root that already checks the same permission, and guarding every field
would add one `CheckPermission` gRPC call per object (N+1).

Tenant semantics do **not** change: resolvers keep passing `user.account` as
`organizationId` (REST does the same); switching to `req.organizationId` would
orphan apps/channels stored under the JWT account claim.

## Config prerequisite

`PermissionGuard` resolves the organization for JWT callers via
`listOrganizations`; the e2e fixtures therefore create the role in the carrier
org and sign the account into it (`signAs(accountId, organizationId)`).

## Acceptance

- [ ] every telegram GQL root has a permission gate
- [ ] e2e: no-permission caller gets `Insufficient permissions` on GQL
      mutations and queries; a permitted caller passes
- [ ] `pnpm --filter @kvads/api-gateway lint` + `build` — green
- [ ] full `pnpm test:e2e:local:teardown` — green
