# TelegramAuthService (`auth.proto`)

Thin gRPC facade over the Telegram login code flow. Both RPCs enqueue Bull jobs
on the `telegram:auth` queue and return immediately; the MTProto round-trip
happens in `auth.processor.ts`.

| RPC | Request → Response | Notes |
|---|---|---|
| `SendCodeByAppId` | `SendCodeByAppIdRequest` → `SendCodeByAppIdResponse` | Requires the app to belong to `organization_id`; job id `sendCode:<appId>`. |
| `VerifyCodeByAppId` | `VerifyCodeByAppIdRequest` → `VerifyCodeByAppIdResponse` | Job id `verifyCode:<appId>:<code>`; `code` is hashed in the job payload. |

Example:

```ts
const sent = await authRpc.sendCodeByAppId({ id: appId, organizationId });
if (!sent.success) throw new Error(sent.error?.message);
```

Errors: `TELEGRAM_APP_DOES_NOT_EXIST` when the app id is unknown **or** belongs
to another organization (deliberately indistinguishable).
