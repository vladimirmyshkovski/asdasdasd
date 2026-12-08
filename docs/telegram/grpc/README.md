# telegram-service gRPC API

The service listens on gRPC `:4003` (`TELEGRAM_SERVICE_URL`) and speaks the
`telegram` protobuf package. Proto files are the source of truth:

| Domain | Proto | Service | Documented RPCs |
|---|---|---|---|
| App | `app.proto` | `TelegramAppService` | 9 |
| Auth | `auth.proto` | `TelegramAuthService` | 2 |
| Bot | `bot.proto` | `TelegramBotService` | 5 |
| Channel | `channel.proto` | `TelegramChannelService` | 35 |
| Post | `post.proto` | `TelegramPostService` | 5 |
| Legacy auth | `legacyauth.proto` | `TelegramLegacyAuthService` | 2 (deprecated alias) |
| Message | `telegram.proto` | `TelegramService` | 3 |

Sources: `libs/proto/src/source/proto/telegram/`. After editing a `.proto` run
`pnpm generate` and commit the generated `*.pb.ts` / `*.pb.js` files.

## Response envelope

Every response is a `oneof` of `success` and `error`. Do not add new
`success = false` flags — use the envelope:

```protobuf
message GetTelegramAppByIdResponse {
  oneof response {
    GetTelegramAppByIdSuccessResponse success = 1;
    GetTelegramAppByIdErrorResponse error = 2;
  }
}
```

`GlobalRpcExceptionFilter` maps uncaught errors to `INTERNAL` and logs them; a
handler that can fail on caller input should return the `error` envelope with a
domain error code instead.

## Authentication and tenancy

- The service trusts the cluster network; JWT / API-key checks happen in
  `api-gateway`.
- Any RPC that returns or mutates organization data takes `organization_id`
  and filters by it. Omitting it is a bug, not a wildcard.
- Channel and post rows inherit their organization from the linked
  `TelegramApp`; a caller-supplied `appId` must be verified against the
  organization before insert (see `docs/telegram/MULTITENANCY_QUERY_REVIEW.md`).

## Proto compatibility policy

`libs/proto` is a shared contract between api-gateway and every backend
service. Changes follow these rules:

- Field numbers are never reused or renumbered. A removed field keeps its
  number with `reserved <n>;`.
- New fields are additive and optional; a reader ignores unknown fields.
- Enum values are append-only. Existing values keep their numbers.
- Breaking changes (rename, type change, removal) need two releases: add the
  new field/RPC and migrate callers in the gateway, then delete the old one.
  Never rename or drop in the same release.
- Service and package names are stable; the legacy `legacyauth` package is
  kept only for backward compatibility and is closed to new callers.
- After editing a `.proto`, run `pnpm generate` and commit the generated
  `*.pb.ts` and `*.pb.js` files. A PR without them fails CI.

## Per-domain docs

- [app.md](app.md)
- [auth.md](auth.md)
- [bot.md](bot.md)
- [channel.md](channel.md)
- [post.md](post.md)
- [legacyauth.md](legacyauth.md)
- [telegram.md](telegram.md)
