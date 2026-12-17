# CMS Service

gRPC-микросервис `:4002` для версионированного контента, планов публикаций,
самих публикаций в Telegram и платных действий (joins/views/emojis) с оплатой
через `payment-service`.

## Стек

- **NestJS 11** (`@nestjs/microservices`, gRPC)
- **Gel** — отдельная БД `/cms` (`GEL_DSN`)
- **Bull/Redis** — очередь публикаций, DLQ, отложенные publish/unpublish
- **Sentry** — ошибки, если задан `SENTRY_DSN`
- Планировщик — **только Bull delayed jobs**; `@nestjs/schedule` остаётся для
  периодического восстановления order-resender'ов на boot

## Модули

| Модуль | Назначение |
|---|---|
| `content/` | Версионированный контент: `createContent`, `getContentById`, `getContents`, `updateContentById`, `deleteContentById`, `restoreContentById` |
| `plan/` | Планы по каналам: CRUD + `getPlansByChannelId(s)` |
| `publication/` | CRUD, publish/unpublish, resend, импорт из TG-сообщений, синхронизация правок, Bull consumer |
| `order/` | Заказы joins/views/emojis, executions, reaction/resend worker'ы |
| `lifecycle/` | Доменные события (`ORDER_CREATED`, `CONTENT_UPDATED`, …) |
| `audit-log/` | `AuditLogEntry` для publication/plan/content мутаций |

## Модель версионирования

`Content` — версия контента, `MessageContent` — **неизменяемое поколение одного сообщения**.

- Ссылка на альбом сообщений живёт на `Content`: `multi messages: MessageContent { position: int64 }`. Порядок задаётся link property `position` (не порядком вставки), потому что одна строка `MessageContent` может входить в несколько версий.
- `MessageContent` — это «поколение»: `{id, text, url, prev}`. `prev` указывает на строку, которую данное поколение заменило.
- **Неизменённое сообщение не создаёт новую строку.** При обновлении версии сервис переиспользует существующий `MessageContent` (строка становится общей для обеих версий) и создаёт новую строку только для реально изменившихся сообщений.
- `prevId` в payload (`raw.files[].prevId`) — id сообщения обновляемой версии, которое заменяется. Если он не принадлежит этой версии — ответ `ContentServiceErrorCode.CONFLICT` (`CONTENT_CONFLICT`), payload считается устаревшим.
- Цепочка версий: `Content.prev` / `Content.next` (uuid-свойства). Новая версия всегда добавляется **в конец цепочки** (после её головы), поэтому обновление старой версии не ломает цепочку. Откат = `PATCH` старой версии с её значениями: строки `MessageContent` переиспользуются, новые не создаются.
- Сборка версии выполняется в одной Gel-транзакции (`ContentDatabaseProvider.transaction`).

## Multi-tenancy

Каждый gRPC-запрос обязан нести metadata `x-organization-id`. Гейтвей
проставляет её из аутентифицированного аккаунта; `OrganizationContextInterceptor`
перезаписывает `organizationId` в payload и отклоняет вызов без metadata
(`PERMISSION_DENIED`). Все EdgeQL-запросы фильтруют по `organizationId`;
health-проба — единственное исключение.

## Ошибки и health

- Доменные ошибки — `CmsServiceError` с кодом; контроллеры возвращают
  `oneof { success | error }` (кроме order-хендлеров, которые кидают gRPC
  status).
- `GlobalRpcExceptionFilter` логирует неожиданные ошибки и возвращает
  `INTERNAL` + `Internal error`; тексты EdgeQL/БД клиенту не уходят.
- `grpc.health.v1.Health/Check` → `SERVING` (для k8s/readiness-проб).
- `bootstrap()` падает с `process.exit(1)`, если сервис не смог занять порт;
  `enableShutdownHooks()` даёт корректно завершиться по SIGTERM.

## Конфигурация

| Переменная | По умолчанию | Значение |
|---|---|---|
| `CMS_SERVICE_HOST` / `CMS_SERVICE_PORT` | `0.0.0.0` / `4002` | адрес gRPC-сервера (legacy fallback: `MESSAGE_SERVICE_*`) |
| `GEL_DSN` | — | `gel://user:pass@host:port/cms` |
| `QUEUE_HOST` / `QUEUE_PORT` | `REDIS_HOST` / `REDIS_PORT` | Redis для Bull |
| `SENTRY_DSN` | — | включает Sentry |

Невалидный порт роняет сервис на старте, а не превращается в `NaN`.

## API (gRPC)

Proto — `libs/proto/src/source/proto/cms/{content,plan,publication,order}.proto`.

Пример вызова (Node, `@grpc/grpc-js` + `@grpc/proto-loader`):

```ts
const metadata = new grpc.Metadata();
metadata.set('x-organization-id', organizationId);
client.getContentById({ id }, metadata, (err, response) => { ... });
```

### Автоимпорт публикаций из telegram (задача #199)

`PublicationService.AutoImportTelegramMessages` — создание публикации для новых
сообщений (или альбома) канала. Вызывает telegram-service, когда канал с
включённым `autoImportEnabled` получил новое сообщение.

- Цепочка импорта живёт в `PublicationImporter` (`src/publication/importer/`):
  контент сообщений → `Content` (версия) → `TelegramPost` → `Plan` → `Publication`.
- Публикация помечается флагом `Publication.autoImported` — она остаётся
  редактируемой и удаляемой как обычная.
- Вызов **идемпотентен**: если сообщения уже импортированы, cms возвращает
  существующую публикацию с `alreadyImported = true` и ничего не создаёт.
  Проверка: `TelegramPostService.GetTelegramPostIdsByTgIds` в telegram-service
  + `getPublicationByPostId` в cms.

### Синхронизация правок и удалений сообщений (задача #253)

`PublicationService.SyncTelegramPostMessages` — приводит контент публикации в
соответствие с состоянием канала, когда сообщение было отредактировано или
удалено. Вызывает telegram-service.

- **Ничего не удаляется.** Изменение создаёт **следующую версию** `Content`:
  - отредактированное сообщение → новая строка `MessageContent` с
    `prev` → строки, которую она заменяет;
  - неизменённые сообщения → та же строка `MessageContent`, общая с прежней
    версией;
  - удалённое сообщение → в новую версию не линкуется, его строка остаётся в
    БД и в предыдущих версиях.
- `Publication.content` переключается на новую версию, цепочка
  `Content.prev/next` остаётся линейной.
- Логика живёт в `PublicationSyncService` (`src/publication/sync/`): публикация
  по `postId` → текущая версия → актуальный контент отредактированных
  сообщений (запрашивается у telegram-service через
  `GetContentFromTgMessagesById`, медиа перезаливается в MinIO) → новая
  версия → переключение публикации.
- Если ничего не изменилось — новая версия не создаётся (`changed = false`).
- Ответ содержит новую карту `tgId → messageContentId`: telegram-service
  обновляет по ней `TelegramMessage.messageContentId`.

## Сборка и запуск

```bash
pnpm --filter @kvads/proto build          # один раз / после proto
pnpm --filter @kvads/cms-service build
node dist/main.js
```

- Output: `dist/main.js` (flat, без path aliases `@kvads/*` в runtime).
- `Dockerfile` кладёт `proto/health.proto` в образ.
- Тесты: `pnpm --filter @kvads/cms-service test`
- Локальный e2e: `pnpm test:e2e:local:teardown`

## Proto BC policy

- Только аддитивные изменения: новые поля — с новыми номерами; удалённые
  номера и имена резервируются (`reserved`).
- Enum не перенумеровывается; новые значения — в конец.
- `organizationId` остаётся `optional` полем 100 и перезаписывается из metadata.
- Удаление поля/метода — мажорный релиз proto + миграция потребителей.

## Известные ограничения

- Платёжная операция создаётся с `from == to` (organizationId) — продуктовая
  семантика F21 не решена (`TASKS/84` F21/#91). Суммы — целые minor units.
- Нет TLS/mTLS на `:4002`; периметр закрывается сетью/ingress'ом.
- Дубликат `fromTgMessagesToPublication` в `publication.service.ts` убран
  (задача #199): цепочка импорта живёт только в `PublicationImporter`.

## Ссылки

- `docs/audits/cms-service-honest-audit-2026-12-09.md`
- `docs/services/SERVICES.md` — build/run conventions
- `apps/backend/cms-service/AGENTS.md`
