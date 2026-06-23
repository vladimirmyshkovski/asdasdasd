# AGENTS.md

High-signal reference for agents working on telegram-service.

## OVERVIEW

- gRPC microservice on **:4003**, `package: "telegram"`
- **Largest backend service**: ~129 source files, Production
- 5 proto domains: `app`, `channel`, `post`, `bot`, `auth`
- 5 EdgeQL types: `TelegramApp`, `TelegramBot`, `TelegramChannel`, `TelegramPost`, `TelegramMessage`
- Imports `@kvads/tgstat-module` + `@kvads/pexels-module`
- Bull/Redis queue, Grammy (bot), `telegram` (MTProto user client)

## STRUCTURE

```
src/
  main.ts               # NestFactory.createMicroservice<GrpcOptions> on :4003
  app.module.ts          # Root: imports Config, Bull, Schedule, 5 domain modules
  app/                   # TelegramApp CRUD + sendCode/verifyCode/signIn
  auth/                  # Auth (sendCodeByAppId) + legacyauth
  bot/                   # TelegramBot CRUD via Grammy
  channel/               # Messages, files, reactions, adapters, parsers, factories
  post/                  # Post CRUD
  common/                # Config, decorators, client options, utils
dbschema/default.esdl    # Main schema
dbschema/base.esdl       # Abstract types
```

## ENTRY POINTS

| File | Role |
|------|------|
| `src/main.ts` | Bootstrap gRPC on `0.0.0.0:4003`; loads 5 `.proto` files; init Sentry |
| `src/app.module.ts` | Root module — imports 5 domain modules + shared modules |
| `src/index.ts` | Barrel exporting AppModule |

## WHERE TO LOOK

| Domain | Controller | Service | Module |
|--------|-----------|---------|--------|
| App | `app/app.controller.ts` | `app/app.service.ts` | `app/app.module.ts` |
| Auth | `auth/auth.controller.ts` | `auth/auth.service.ts` | `auth/auth.module.ts` |
| Bot | `bot/bot.controller.ts` | `bot/bot.service.ts` | `bot/bot.module.ts` |
| Channel | `channel/channel.controller.ts` | `channel/service/channel.service.ts` | `channel/channel.module.ts` |
| Post | `post/post.controller.ts` | `post/post.service.ts` | `post/post.module.ts` |

Key subdirs: `channel/adapters/` (7 adapters), `channel/dto/fileSender/fileSenderFactories/` (7 factory types), `consumer/` (Bull processors).

## CONVENTIONS

- Each domain: `{domain}.controller.ts` + `.service.ts` + `.module.ts`
- DTOs in `dto/`, providers in `provider/` or `providers/`, queue consumers in `consumer/`
- Protobuf types in `*.pb.ts` per domain
- ESLint: `naming-convention: off` (external API names from Telegram/Grammy)
- Media stored via `@kvads/minio-client-module`; media type dispatch via factory pattern in channel module
- camelCase for ESDL/EdgeQL (see `docs/AGENT_RULES.md` Rule 8)

## ANTI-PATTERNS

- Do NOT add direct `@kvads/proto` dep — it's already inherited; proto changes go through `libs/proto/`
- Do NOT bypass gRPC controller layer — all external access via proto RPCs
- Do NOT commit test media from `src/app/files/` (local fixtures)
- Do NOT use `any` for MTProto responses — use typed adapters
- Do NOT create new top-level modules without registering in `app.module.ts`

## COMMANDS

`pnpm --filter telegram-service {build|start:dev|start:prod|lint|test|generate}` — build, dev, prod, lint, test, regen edgeql. `pnpm generate` for all proto from repo root.

## NOTES

- File sender: factory pattern dispatching by media type via `fileSenderFactoriesMap.ts`
- Bull queue runs auth flows (sendCode, verifyCode, signIn) async. Redis required.
- `legacyauth.controller.ts` + `legacyauth.service.ts` exist alongside current auth — check both before editing auth logic.
- Sentry init in `main.ts` if `SENTRY_DSN` set.
- See root `AGENTS.md` for workspace build order, validation, git workflow.
