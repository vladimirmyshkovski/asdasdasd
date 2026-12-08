# AGENTS.md

High-signal reference for `@kvads/cms-service`.

## OVERVIEW

gRPC microservice on `:4002`. Manages content lifecycle: publications, plans,
content versions, and publication action orders (joins, views, emojis).
Uses Bull/Redis queue + `@nestjs/schedule` for timed publishing. ~212 src
files. Production. Depends on `@kvads/posthog-module`, `@kvads/pexels-module`.

## STRUCTURE

```
src/
  main.ts, app.module.ts      # Bootstrap + root module (4 domains + Bull)
  common/                     # gRPC options/transport, configs, helpers
  publication/                # CRUD + publish/unpublish + builder + consumer
  plan/                       # CRUD + consumer
  content/                    # CRUD + versioning + pexels client
  order/                      # PublicationActionOrder (joins/views/emojis)
dbschema/
  default.esdl, base.esdl     # Core types + soft-delete + timestamp abstracts
```

## ENTRY POINTS

| File | Role |
|------|------|
| `src/main.ts` | Bootstrap gRPC on `0.0.0.0:4002` |
| `src/app.module.ts` | Root module wiring domains + Bull + Schedule |

gRPC only (no HTTP/REST). Transport in `src/common/transport/`.

## WHERE TO LOOK

| Concern | Path |
|---------|------|
| Proto RPCs | `libs/proto/src/source/proto/cms/` (6 .proto files) |
| DB schema | `dbschema/default.esdl` |
| Auto-generated types | `src/app.interfaces.ts` + `libs/proto/src/target/cms/cms.interfaces.ts` |
| EdgeQL | `edgeql/` directory |
| Controllers / Consumers | `src/*/*.controller.ts` / `src/*/*.consumer.ts` |

## CONTENT VERSIONING

- `Content` = версия контента; альбом сообщений — link `multi messages: MessageContent { position: int64 }`
  на `Content` (не на `MessageContent`).
- `MessageContent` = **неизменяемое поколение** сообщения `{id, text, url, prev}`.
  Строка **общая** для всех версий, где сообщение не менялось → дублей нет.
- Изменённое сообщение = новая строка с `prev = <id старой строки>`.
- Порядок альбома — link property `position`, сортировка в TS.
- `raw.files[].prevId` должен принадлежать обновляемой версии, иначе
  `CONFLICT` (`ContentServiceErrorCode.CONFLICT`).
- Сборка версии — одна Gel-транзакция (`ContentDatabaseProvider.transaction`).
- Подробности: `docs/services/CMS.md`, `docs/user-context/decisions/content-versioning-message-sharing.md`.

## CONVENTIONS

- **NestJS gRPC** pattern: controller -> service -> DB. Consumer handles queues.
- **oneof response**: every RPC returns `{ success | error }`. Proto is truth.
- **Soft delete**: entities extend `base::SoftDeleteble` (isDeleted flag,
  access policy hides deleted rows).
- **camelCase** in ESDL fields and EdgeQL params. See `docs/AGENT_RULES.md`.
- **Auto-generated files committed**: `cms.interfaces.ts`, `*.pb.ts`, `*.pb.js`.
  Do NOT hand-edit.
- ESLint `naming-convention` OFF (protobuf compat).

## ANTI-PATTERNS

- Do NOT add HTTP endpoints. gRPC only.
- Do NOT edit auto-generated files (`edgeql/*`, `cms.interfaces.ts`, `*.pb.*`).
- Do NOT bypass soft-delete policies in queries.
- Do NOT change controllers before updating proto + regenerating.
- Do NOT access DB directly in controllers. Use services.

## COMMANDS

`pnpm --filter @kvads/cms-service {build|start:dev|generate|test|lint}`

## NOTES

- **Redis required** for Bull queue. Env: `QUEUE_HOST`/`QUEUE_PORT` or
  `REDIS_HOST`/`REDIS_PORT`.
- Build depends on `@kvads/proto` (sequential chain).
- `telegram.proto` = empty placeholder. `post.proto` = 3 RPCs only.
- See root `AGENTS.md` for workspace-wide commands.
