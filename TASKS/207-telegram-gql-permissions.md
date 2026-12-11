# Task #207: Telegram GQL permission parity

**Status**: Done
**Branch**: `feature/207-telegram-gql-permissions` (merged PR #251, squash `c9008844c`)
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

- [x] every telegram GQL root has a permission gate (19 roots: app 9, channel 6, auth 2, legacyauth 2)
- [x] e2e pins `PermissionGuard` + the expected `Telegram*` permission on all 19 roots; an unauthenticated GQL request returns `Unauthorized` instead of a masked 500. `PermissionGuard`'s GQL denial path is covered by `test/billing/billing-resolver.e2e-spec.ts`; a telegram denial test needs a real Gel client token, which `signAs()` cannot mint
- [x] `pnpm --filter @kvads/api-gateway lint` + `build` — green
- [x] full `pnpm test:e2e` inside the local stack — 24 suites, 303 passed, 1 skipped

## Notes

Fixed two gateway bugs found while wiring the guards: the global
`ThrottlerGuard` crashed every GQL operation on `req.ip`, and
`AllExceptionsFilter` masked GQL guard errors as a 500. The global guard is now
the GQL-aware `GqlThrottlerGuard`; the per-resolver registrations in CMS/billing
were removed because they would have double-counted into the same bucket.
