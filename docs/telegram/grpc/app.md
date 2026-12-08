# TelegramAppService (`app.proto`)

CRUD for Telegram application credentials (apiId/apiHash/phone) plus the auth
code flow. Own DB only — no MTProto call happens inside these handlers; code
sending is queued to the Bull `telegram:auth` processor.

| RPC | Request → Response | Notes |
|---|---|---|
| `CreateTelegramApp` | `CreateTelegramAppRequest` → `CreateTelegramAppResponse` | `organization_id` comes from the gateway JWT; duplicates on apiId/apiHash/phone return `TELEGRAM_APP_ALREADY_EXISTS`. |
| `GetTelegramAppById` | `GetTelegramAppByIdRequest` → `GetTelegramAppByIdResponse` | `organization_id` is optional for internal callers but omitting it returns no match (fail-secure). |
| `UpdateTelegramAppById` | `UpdateTelegramAppByIdRequest` → `UpdateTelegramAppByIdResponse` | Filtered by `organization_id`. |
| `DeleteTelegramAppById` | `DeleteTelegramAppByIdRequest` → `DeleteTelegramAppByIdResponse` | Writes an `audit-log` record. |
| `GetTelegramAppsByAccount` | `…ByAccountRequest` → `…ByAccountResponse` | Account/org scoped list. |
| `GetTelegramAppsCountByAccount` | `…CountByAccountRequest` → `…CountByAccountResponse` | `0` is a valid answer. |
| `SendCodeById` | `SendCodeByIdRequest` → `SendCodeByIdResponse` | Enqueues `sendCode` with job id `sendCode:<appId>`. |
| `VerifyCodeById` | `VerifyCodeByIdRequest` → `VerifyCodeByIdResponse` | Enqueues `verifyCode`. |
| `GetAllTelegramAppIds` | `GetAllTelegramAppIdsRequest` → `GetAllTelegramAppIdsResponse` | **System-level**: returns ids only across all tenants; used by cms-service order reactions. Never expose to tenants. |

Example:

```ts
const app = await appRpc.getTelegramAppById({
  id: '7f0c…',
  organizationId: '4d1a…',
});
if (!app.success) throw new Error(app.error?.message);
```
