# telegram-service: EdgeQL tenant-filter review (§21)

Scope: the 6 of 44 `dbqueries/*.edgeql` files that do not mention
`organizationId`. Audit item §21 in
`docs/audits/telegram-readiness-reaudit-2026-12-06.md`.

Tenancy model: `TelegramChannel` and its child rows have **no**
`organizationId` column. The tenant lives on the linked app:
`TelegramChannel.app → TelegramApp.organizationId`. An insert that accepts an
`appId` (or a `channelId`) is therefore tenant-safe only if the caller verifies
that link first.

| Query | Verdict | Evidence |
|---|---|---|
| `app/getAllTelegramAppIds.edgeql` | **Intentional system query** | Returns ids only (`SELECT TelegramApp { id }`), no secrets. Sole caller: `cms-service` order reactions (`order.reaction.service.ts:74`) which must iterate every tenant. Not reachable from the gateway. Keep as-is; do not expose to tenants. |
| `channel/createTelegramChannel.edgeql` | **Safe after this change** | Takes `appId`; the only entry point (`POST /telegram/channels`, `createTelegramChannels` mutation) now resolves the app with `organizationId` in `api-gateway` before calling the RPC. |
| `channel/createTelegramChannels.edgeql` (bulk) | **Safe after this change** | Caller is `setAdminedPublicChannels`; the service now verifies every `channel.appId` against `request.organizationId` before the bulk insert. |
| `channel/createManyChannels.edgeql` | **Unused** | No provider/service references; superseded by `createTelegramChannels`. Delete candidate in a later cleanup. |
| `channel/createMultipleChannels.edgeql` | **Used by `TelegramChannelDatabaseProvider.createMultipleChannels`** | No production caller in `src/` (only the provider wrapper). If it gets wired, it must reuse the same app-ownership check as `setAdminedPublicChannels`. |
| `channel/createTelegramChannelInfo.edgeql` | **Unused** | The only call site is commented out (`channel.service.ts`, `createTelegramChannelInfo`). Links `channelId` with no org check; do not wire without resolving the channel's app first. |

## Findings and fixes

1. **Cross-tenant channel creation (fixed).** `POST /telegram/channels` and the
   `createTelegramChannels` GraphQL mutation forwarded a caller-supplied
   `appId` straight to the RPC. Any authenticated org could create a channel on
   another org's app if it knew the UUID. The gateway now calls
   `TelegramAppService.getTelegramAppById({ id, organizationId })` first and
   fails with `400 Telegram app not found`.
2. **`SetAdminedPublicChannels` bulk insert (fixed).** The RPC accepted
   `organization_id` but ignored it when inserting `request.channels`. The
   service now verifies each `appId` via
   `TelegramAppService.getTelegramAppSuccessById({ id, organizationId })`.
   Covered by `channel.service.spec.ts`.
3. **Bulk-insert queries carry no filter by design.** The org boundary is the
   app link, so the invariant belongs in the handler, not in EdgeQL. This is
   now documented in `docs/telegram/grpc/channel.md`.

## Remaining follow-ups (not blocking §21)

- Delete or wire `createManyChannels` / `createMultipleChannels` /
  `createTelegramChannelInfo`; each unused query keeps a latent gap.
- If `CreateTelegramChannelRequest` ever needs an org field, add
  `organization_id` to the proto and enforce the check inside the service as
  defence in depth; today the gateway is the only caller.
