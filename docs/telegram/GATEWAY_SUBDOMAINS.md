# api-gateway telegram subdomains

Gateway-side map of the telegram domain. The `grpc/*.md` pages document the
telegram-service contracts; this page documents **who exposes them to
clients** and **what guards the call**. Source root:
`apps/backend/api-gateway/src/telegram/`.

| Subdomain | REST | GQL | Auth | Permission | Downstream RPC service |
|---|---|---|---|---|---|
| app | `/telegram/apps` | `TelegramAppResolver` | JWT | `TelegramApp*` | `TelegramAppService` |
| proxy | `/telegram/proxy` | — | JWT | `TelegramAppUpdate` | `TelegramAppService` |
| auth | — | `TelegramAuthResolver` | JWT | `TelegramAppUpdate` | `TelegramAuthService` |
| legacyauth | `/telegram/auth/legacy` | `TelegramLegacyAuthResolver` | JWT | `TelegramAppUpdate` | `TelegramLegacyAuthService` (deprecated) |
| channel | `/telegram/channels` | `TelegramChannelResolver` | JWT | `TelegramChannel*` | `TelegramChannelService` |
| bot | — | — | — | — | `TelegramBotService` (proxy only) |

All gRPC calls unwrap through `parseGRPCResponse` from `@kvads/common-module`;
see `grpc/README.md` for the response envelope.

## app

`app.controller.ts` (REST) and `app.resolver.ts` (GQL) are two surfaces over
the same service. REST: `POST /telegram/apps`, `GET`, `GET /count`,
`GET /:id`, `DELETE /:id` with `TelegramAppCreate` / `TelegramAppRead` /
`TelegramAppDelete`. GQL exposes the same CRUD plus `sendCodeById`,
`verifyCodeById`, `deactivateById` and the `adminedPublicChannels` / `channels`
field resolvers (`updatePostByIdt` is commented out in the resolver). Every GQL
root requires its `TelegramApp*` permission, same as REST.

`organizationId` always comes from the JWT (`user.account`), never from the
request body.

## proxy

`telegram-proxy.controller.ts` is the REST path for the MTProto sign-in flow:
`POST /telegram/proxy/apps/sendCode/:id` and `.../verify/:id`, both requiring
`TelegramAppUpdate` and throttled to **10 requests / 60 s per endpoint**
(Telegram `FLOOD_WAIT` exposure). The GQL twins live in the app and auth
resolvers.

## auth

`TelegramAuthResolver` exposes `sendCodeById` and `verifyCodeById` as GQL
mutations on `TelegramAppModel`. `auth.controller.ts` is an empty Swagger
stub — the REST equivalents are the proxy routes above. JWT guarded; both
mutations require `TelegramAppUpdate`, matching the REST proxy.

## legacyauth

Deprecated alias for the auth flow (`@deprecated`, keep until all clients
migrate). Exposes the same two operations over both REST
(`/telegram/auth/legacy/sendCode/:id`, `/verify/:id`) and GQL
(`TelegramLegacyAuthResolver`); REST requires `TelegramAppUpdate`. It talks to
`TelegramLegacyAuthService`, a different gRPC service with identical
operation names.

## channel

REST `/telegram/channels` uses **API-key auth** (`ApiKeyGuard`) plus
`PermissionGuard`: `TelegramChannelCreate` / `Update` / `Delete` / `Read`.
Routes: `POST`, `PATCH /:id`, `DELETE /:id`, `GET`, `GET /count`, `GET /:id`,
`GET /:id/history`.

`TelegramChannelResolver` (GQL) uses `GqlAuthGuard` + `PermissionGuard` and
passes `user.account` as `organizationId` into every channel RPC; each root
requires its `TelegramChannel*` permission, same as REST. Field resolvers stay
on `GqlAuthGuard` (reachable only through a guarded root). Channel RPCs are org-scoped in
telegram-service for own-DB reads/writes; `CreateTelegramChannel` binds the
new row to the supplied `appId`, and the gateway's `TelegramChannelService`
fetches that app under the caller-derived organization first, so an app from
another org is rejected before any MTProto work.

## bot

`TelegramBotService` is a gRPC client only — no controller, no resolver. Its
five RPCs (`CreateTelegramBot`, list/count/by-id, `HandleWebhookByBotId`) are
consumed by future callers in-process; the webhook RPC is a planned stub.

## Not exposed by the gateway

`SendMessageInChannelByChannelId`, `JoinChannel`, `LeaveChannel`,
`ForwardMessages`, media uploads and the other MTProto proxy RPCs exist in
`channel.proto` but have **no api-gateway route**. The send-message RPC is
called by cms-service publications; join/leave/forward have no in-repo caller
yet. App-level MTProto flood-wait/backoff is therefore a telegram-service
concern, not a gateway throttle.
