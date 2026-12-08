# TelegramBotService (`bot.proto`)

Bot tokens and bot metadata. The bot runner is not implemented yet; the
`HandleWebhookByBotId` RPC is a documented stub with no callers (see T1-TS-1 in
`docs/audits/telegram-readiness-reaudit-2026-12-06.md`).

| RPC | Request → Response | Notes |
|---|---|---|
| `CreateTelegramBot` | `CreateTelegramBotRequest` → `CreateTelegramBotResponse` | Stores the token; org from the gateway JWT. |
| `GetTelegramBotById` | `GetTelegramBotByIdRequest` → `GetTelegramBotByIdResponse` | Org scoped. |
| `GetTelegramBotsByAccount` | `…ByAccountRequest` → `…ByAccountResponse` | Org scoped list. |
| `GetTelegramBotsCountByAccount` | `…CountByAccountRequest` → `…CountByAccountResponse` | `0` is valid. |
| `HandleWebhookByBotId` | `HandleWebhookByBotIdRequest` → `…Response` | **Stub.** Returns an error; do not wire until the HTTP webhook + bot runner lands. |

Example:

```ts
const bots = await botRpc.getTelegramBotsByAccount({ organizationId });
```
