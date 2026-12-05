# Telegram Endpoint Taxonomy — Proxy vs Our-Own

> **Status:** Decision #1 fully applied — decorator (PR-A, #183) + REST namespace split (PR-B)
> **Last updated:** 2026-12-05
> **Refs:** [`docs/telegram/ARCHITECTURE_CONCERNS.md`](../telegram/ARCHITECTURE_CONCERNS.md) Concern #1

## REST namespace split (Decision #1, PR-B)

As of PR-B, the api-gateway exposes proxy endpoints under a dedicated
namespace:

| Tag | REST path prefix | Example |
|---|---|---|
| **proxy** | `/telegram/proxy/*` | `POST /telegram/proxy/apps/sendCode/:id` |
| **own** | `/telegram/{apps,channels,posts}/*` | `POST /telegram/apps`, `POST /telegram/channels` |
| **legacy** | `/telegram/auth/legacy/*` | `POST /telegram/auth/legacy/sendCode/:id` (`@Deprecated`, T2.5) |

Controllers:
- `apps/backend/api-gateway/src/telegram/app/telegram-proxy.controller.ts` →
  `/telegram/proxy` (canonical proxy for app.proto auth flow)
- `apps/backend/api-gateway/src/telegram/app/app.controller.ts` →
  `/telegram/apps` (own only — sendCode/verify removed)
- `apps/backend/api-gateway/src/telegram/auth/legacyauth.controller.ts` →
  `/telegram/auth/legacy` (T2.5 deprecated)
- `apps/backend/api-gateway/src/telegram/auth/auth.controller.ts` →
  empty stub for backwards-compatible Swagger tag

Inventory of all 60 gRPC RPCs exposed by telegram-service, classified by
source of truth: **proxy** (calls user's Telegram account via MTProto or
Bot API) vs **own** (only reads/writes our Gel/EdgeDB).

## Classification rules

| Tag | Meaning |
|---|---|
| **proxy** | Makes outbound call to live Telegram API (MTProto or Bot). Requires valid `sessionString` + IP binding. Side-effects on user's account. |
| **own** | Reads/writes only our DB. No external side effects. |
| **mixed** | Reads our DB AND calls Telegram API. (Rare; few methods cross categories.) |

Heuristics used:
- **proxy**: method name contains `Send*`, `Join*`, `Leave*`, `Forward*`,
  `Read*`, `Download*`, `GetMessageHistory`, `GetChannelInfo`,
  `SendReaction`, `EditChannelPhoto*`, `InviteTo*`, `HandleWebhook*`,
  `PinMessage`, `UnpinMessage`, `GetPinnedMessage*`, `GetChannelParticipant`,
  `GetEmojis*`, `GetContentFromTgMessages`
- **own**: method name contains `Create*`, `Get*` (without proxy keywords),
  `Update*`, `Delete*`, `SetAdminedPublicChannels*`, `Get*Count`,
  `GetAll*`

Verification: cross-checked with `clientProvider`/`channelClient`/Grammy
usage in `apps/backend/telegram-service/src/`. Each `proxy` method below
has a code reference.

---

## app.proto — TelegramAppService (9 RPCs)

| RPC | Type | Notes |
|---|---|---|
| `CreateTelegramApp` | own | DB insert only |
| `GetTelegramAppById` | own | DB read |
| `UpdateTelegramAppById` | own | DB update (password/phone/etc.) |
| `DeleteTelegramAppById` | own | DB delete |
| `GetTelegramAppsByAccount` | own | DB query |
| `GetTelegramAppsCountByAccount` | own | DB count |
| `SendCodeById` | **proxy** | `telegram.sendCode()` MTProto call |
| `VerifyCodeById` | **proxy** | `telegram.signIn()` MTProto call |
| `GetAllTelegramAppIds` | own | DB query |

---

## auth.proto — TelegramAuthService (2 RPCs)

| RPC | Type | Notes |
|---|---|---|
| `SendCodeByAppId` | **proxy** | `telegram.sendCode()` MTProto |
| `VerifyCodeByAppId` | **proxy** | `telegram.signIn()` MTProto |

---

## legacyauth.proto — TelegramLegacyAuthService (2 RPCs)

| RPC | Type | Notes |
|---|---|---|
| `SendCodeByAppId` | **proxy** | Legacy path, same as auth.proto |
| `VerifyCodeByAppId` | **proxy** | Legacy path, same as auth.proto |

---

## bot.proto — TelegramBotService (5 RPCs)

| RPC | Type | Notes |
|---|---|---|
| `CreateTelegramBot` | own | DB insert |
| `GetTelegramBotsByAccount` | own | DB query |
| `GetTelegramBotsCountByAccount` | own | DB count |
| `GetTelegramBotById` | own | DB query |
| `HandleWebhookByBotId` | **proxy** | Grammy Bot API webhook |

---

## post.proto — TelegramPostService (5 RPCs)

| RPC | Type | Notes |
|---|---|---|
| `CreateTelegramPost` | own | DB insert |
| `GetTelegramPostById` | own | DB read |
| `GetTelegramPostsCountByChannelId` | own | DB count |
| `UpdateTelegramPostById` | own | DB update only (post.service.ts delegates to provider, no MTProto) |
| `DeleteTelegramPostById` | own | DB delete only (post.service.ts calls `deleteTelegramMessageByTelegramPostId` which is DB) |

---

## channel.proto — TelegramChannelService (34 RPCs)

| RPC | Type | Notes |
|---|---|---|
| `SetAdminedPublicChannels` | **mixed** | `checkExistingChannels()` calls MTProto `checkUsername`, then DB insert |
| `GetTelegramChannelsByAccount` | own | DB query |
| `GetTelegramChannelsCountByAccount` | own | DB count |
| `GetTelegramChannelsByAppId` | own | DB query |
| `GetTelegramChannelById` | own | DB query |
| `UpdateTelegramChannelById` | own | DB update |
| `DeleteTelegramChannelById` | own | DB delete |
| `GetAdminedPublicChannelsById` | **proxy** | MTProto `getAdminedPublicChannels` |
| `CreateTelegramChannel` | **mixed** | MTProto `createChannel` + DB insert |
| `SendMessageInChannelByChannelId` | **proxy** | `telegram.sendMessage()` MTProto |
| `GetMessageHistoryOfChannelByChannelId` | **proxy** | MTProto `getHistory` |
| `GetMessageHistoryOfChannelByChannelUsername` | **proxy** | MTProto `getHistory` |
| `DeleteMessagesFromChannelByAppId` | **proxy** | MTProto `deleteMessages` |
| `UpdatePostById` | **mixed** | DB + MTProto edits (channel/service/post.service.ts) |
| `DeletePostById` | **mixed** | DB + MTProto deletes (channel/service/post.service.ts) |
| `InviteToTelegramChannelByUsernames` | **proxy** | MTProto `inviteToChannel` |
| `GetChannelInfo` | **proxy** | MTProto `getFullChannel` |
| `GetChannelParticipant` | **proxy** | MTProto `getParticipant` |
| `ReadMessages` | **proxy** | MTProto `readHistory` |
| `SendReaction` | **proxy** | MTProto `sendReaction` |
| `GetEmojisList` | **proxy** | MTProto `getEmojisStickerSet` |
| `CancelReaction` | **proxy** | MTProto message edit (remove reaction) |
| `CheckReaction` | **proxy** | MTProto read (was reaction sent?) |
| `JoinChannel` | **proxy** | MTProto `joinChannel` |
| `LeaveChannel` | **proxy** | MTProto `leaveChannel` |
| `ForwardMessages` | **proxy** | MTProto `forwardMessages` |
| `DownloadFileFromMessage` | **proxy** | MTProto media download |
| `DownloadChannelPhotoById` | **proxy** | MTProto media download |
| `EditChannelPhotoById` | **proxy** | MTProto `editChannelPhoto` |
| `GetContentFromTgMessagesById` | **proxy** | MTProto read |
| `PinMessage` | **proxy** | MTProto `pinMessage` (delegates to telegram.pinMessage) |
| `UnpinMessage` | **proxy** | MTProto `unpinMessage` |
| `GetPinnedMessage` | **mixed** | DB + MTProto |
| `GetAllPinnedMessages` | **mixed** | DB + MTProto |

---

## telegram.proto — TelegramService (3 RPCs, placeholder)

| RPC | Type | Notes |
|---|---|---|
| `SendMessageByChannelId` | **proxy** | MTProto sendMessage |
| `UpdateMessageByChannelId` | **proxy** | MTProto editMessage |
| `DeleteMessageByChannelId` | **proxy** | MTProto deleteMessage |

---

## Summary

| Type | Count | % |
|---|---|---|
| **proxy** | 32 | 53% |
| **own** | 22 | 37% |
| **mixed** | 6 | 10% |
| **TOTAL** | 60 | 100% |

By service:

| Service | proxy | own | mixed |
|---|---|---|---|
| TelegramAppService (app.proto) | 2 | 7 | 0 |
| TelegramAuthService (auth.proto) | 2 | 0 | 0 |
| TelegramLegacyAuthService | 2 | 0 | 0 |
| TelegramBotService (bot.proto) | 1 | 4 | 0 |
| TelegramPostService (post.proto) | 0 | 5 | 0 |
| TelegramChannelService (channel.proto) | 22 | 6 | 6 |
| TelegramService (telegram.proto) | 3 | 0 | 0 |

> **Correction 2026-12-05 (#158):** re-checked the channel rows against code.
> `CreateTelegramChannel`, `SetAdminedPublicChannels` and
> `GetAdminedPublicChannelsById` call MTProto, so they are no longer counted as
> own. The 4 bot own RPCs are also currently unreachable:
> `TelegramBotModule` registers no controller and `TelegramBotController` lacks
> `@TelegramBotServiceControllerMethods()`.

### Decorator coverage (PR #183)

`@TelegramProxy()` applied to all 35 unique implemented proxy/mixed methods
(app: 2 + auth: 2 + legacyauth: 2 + bot: 1 + channel: 28 — includes 1 dead-code
duplicate `sendMessageInChannelByAppId` that wraps the same gRPC RPC as
`sendMessageInChannelByChannelId`).

Not decorated: 3 placeholder RPCs in `telegram.proto` (no implementation yet).

---

## Next steps

Decision **namespace + decorator** approved. Implementation:

1. `@TelegramProxy()` method-level decorator
   (`apps/backend/telegram-service/src/common/decorators/telegram-proxy.decorator.ts`).
2. Apply to the 38 proxy methods (above).
3. api-gateway REST path namespace: `/telegram/proxy/*` for proxy methods,
   `/telegram/*` for own.
4. GQL: similar namespace split.
5. Update `docs/telegram/ARCHITECTURE_CONCERNS.md` Concern #1 to Decision #1.

PR scope will be split:
- **PR A:** decorator + apply to all proxy methods + this catalog
- **PR B:** api-gateway REST/GQL namespace split + Decision #1 doc

Step 1 complete. Awaiting user approval before PR A.
