# TelegramChannelService (`channel.proto`)

Channel CRUD, MTProto channel actions (messages, reactions, files, members) and
pinned posts. Own-DB RPCs are filtered by `organization_id`; proxy RPCs operate
on a live Telegram session resolved from `appId`/`channelId`.

## Own DB

| RPC | Notes |
|---|---|
| `CreateTelegramChannel` | Resolves a live session from `appId`; the gateway verifies the app belongs to the caller's org first. |
| `SetAdminedPublicChannels` | Bulk insert of `request.channels`; every `appId` is checked against `request.organization_id` before insert. |
| `GetTelegramChannelsByAccount` / `…CountByAccount` | Org scoped. |
| `GetTelegramChannelsByAppId` | `organization_id` required. |
| `GetTelegramChannelById` | `organization_id` required. |
| `UpdateTelegramChannelById` / `DeleteTelegramChannelById` | `organization_id` required. |
| `UpdatePostById` / `DeletePostById` | Mirrors post RPCs for channel-scoped posts. |

## MTProto proxy — channel metadata

| RPC | Notes |
|---|---|
| `GetAdminedPublicChannelsById` | Live `channels.getAdminedPublicChannels`. |
| `GetChannelInfo` | Live `channels.getFullChannel`. |
| `GetChannelParticipant` | Live participant lookup. |
| `InviteToTelegramChannelByUsernames` | Live `channels.inviteToChannel`. |
| `JoinChannel` / `LeaveChannel` | Live join/leave (`JoinLeaveChannelRequest`). |
| `DownloadChannelPhotoById` / `EditChannelPhotoById` | Photo download / upload. |
| `GetContentFromTgMessagesById` | Resolves message content for CMS. |

## MTProto proxy — messages and files

| RPC | Notes |
|---|---|
| `SendMessageInChannelByChannelId` | Live send. |
| `GetMessageHistoryOfChannelByChannelId` / `…ByChannelUsername` | Live history. |
| `DeleteMessagesFromChannelByAppId` | Bulk delete by app. |
| `ReadMessages` | Mark as read. |
| `ForwardMessages` | Forward between channels. |
| `DownloadFileFromMessage` | Saves a file to MinIO, returns metadata. |
| `PinMessage` / `UnpinMessage` / `GetPinnedMessage` / `GetAllPinnedMessages` | Live pin state. |

## MTProto proxy — reactions

| RPC | Notes |
|---|---|
| `SendReaction` / `CancelReaction` / `CheckReaction` | Live `messages.sendReaction` family. |
| `GetEmojisList` | Static reaction set from Telegram. |

## Tenancy invariant

`TelegramChannel` has no `organizationId` column: the tenant is
`TelegramChannel.app.organizationId`. Therefore **any RPC that accepts an
`appId` must verify it against the caller's organization before touching the DB
or MTProto** (see `docs/telegram/MULTITENANCY_QUERY_REVIEW.md`).

Example:

```ts
const res = await channelRpc.getTelegramChannelById({ id, organizationId });
```
