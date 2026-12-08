# TelegramLegacyAuthService (`legacyauth.proto`)

Deprecated duplicate of `TelegramAuthService` kept for old callers that use the
`legacyauth` package name.

| RPC | Status |
|---|---|
| `SendCodeByAppId` | Deprecated — use `TelegramAuthService.SendCodeByAppId`. |
| `VerifyCodeByAppId` | Deprecated — use `TelegramAuthService.VerifyCodeByAppId`. |

Do not add new callers. Removal requires migrating every consumer to
`auth.proto` and deleting the legacy registration in `app.module.ts`.
