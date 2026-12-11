# AGENTS.md

High-signal reference for `@kvads/cms-service`.

## OVERVIEW

gRPC microservice on `:4002`. Manages content lifecycle: publications, plans,
content versions, and publication action orders (joins, views, emojis).
Bull/Redis drives timed publish/unpublish; `@nestjs/schedule` only restores
order-resender intervals on boot. ~100 src files. Production. Depends on
`@kvads/proto`, `@kvads/gel-module`, `@kvads/sentry-module`.

## STRUCTURE

```
src/
  main.ts, app.module.ts      # Bootstrap + root module (4 domains + Bull)
  common/                     # gRPC options, clients, filters, interceptors
  publication/                # CRUD + publish/unpublish + Bull consumer
  plan/                       # CRUD + consumer
  content/                    # CRUD + versioning + raw validation
  order/                      # PublicationActionOrder (joins/views/emojis)
dbschema/
  default.esdl, base.esdl     # Core types + soft-delete + timestamp abstracts
```

## ENTRY POINTS

| File | Role |
|------|------|
| `src/main.ts` | Bootstrap gRPC on `CMS_SERVICE_HOST:PORT` (default `0.0.0.0:4002`), global filter, shutdown hooks |
| `src/app.module.ts` | Root module wiring domains + Bull + Schedule |
| `src/health/health.controller.ts` | `grpc.health.v1.Health/Check` |

gRPC only (no HTTP/REST). Listen address: `src/common/grpc-url.ts`.

## WHERE TO LOOK

| Concern | Path |
|---------|------|
| Proto RPCs | `libs/proto/src/source/proto/cms/` (content, plan, publication, order) |
| DB schema | `dbschema/default.esdl` |
| Auto-generated types | `src/app.interfaces.ts` + `libs/proto/src/target/cms/cms.interfaces.ts` |
| EdgeQL | `dbqueries/*.edgeql` → generated `edgeql/` |
| Error contract | `src/common/filters/global-rpc-exception.filter.ts` + per-domain `*.helper.ts` |
| Payload validation | `src/common/validation.ts` — status enum, ISO dates, `start <= end` |
| Tenant metadata | `src/common/interceptors/organization-context.interceptor.ts` (`x-organization-id`) |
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
- **oneof response**: most domain RPCs return `{ success | error }`. Order
  handlers throw gRPC statuses; the global filter maps unexpected errors to
  `INTERNAL` and hides internals.
- **Soft delete**: entities extend `base::SoftDeleteble` (isDeleted flag,
  access policy hides deleted rows).
- **Tenant scope**: every RPC needs gRPC metadata `x-organization-id`; all
  queries filter by `organizationId`. Health checks are the only exception.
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
- `grpc.health.v1` proto: `proto/health.proto`, shipped in the production image.
- Publish scheduling: Bull delayed jobs `publish|unpublish:{org}:{id}` (see
  `src/publication/scheduling.ts`); no `setTimeout` schedulers.
- Proto BC policy: additive fields only, `reserved` numbers, append-only enums.
- See root `AGENTS.md` for workspace-wide commands.
