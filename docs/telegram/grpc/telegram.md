# TelegramService (`telegram.proto`)

Low-level message operations addressed by channel, used by higher-level
services that already resolved the channel/app.

| RPC | Request → Response | Notes |
|---|---|---|
| `SendMessageByChannelId` | `SendMessageByChannelIdRequest` → `…Response` | Live MTProto send. |
| `UpdateMessageByChannelId` | `UpdateMessageByChannelIdRequest` → `…Response` | Live edit. |
| `DeleteMessageByChannelId` | `DeleteMessageByChannelIdRequest` → `…Response` | Live delete. |

Prefer the channel-domain RPCs when you also need channel/tenant validation;
these assume `channelId` was resolved and authorized by the caller.
