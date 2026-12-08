# CMS Service

## Description

NestJS gRPC микросервис для управления контентом и публикациями в Telegram-платформе. Управляет версионированным контентом, планами публикаций (группировка по каналам), самими публикациями в Telegram, а также платными действиями (joins, views, emojis) с интеграцией с `payment-service`/`billing-service`.

## Technology Stack

- **Framework:** NestJS
- **Database:** Gel (`gel-cms` инстанс, в перспективе будет присоединён к общей БД auth через `ext::auth::Identity` ссылку)
- **Transport:** gRPC (localhost:4002)
- **Queue:** Bull (Redis) — для async публикаций и scheduled tasks
- **Scheduler:** NestJS `ScheduleModule` — для отложенных публикаций
- **Proto:** `@kvads/proto` (cms package)
- **Cache:** Redis (для часто запрашиваемых данных)

## Modules

### Content Module (`src/content/`)
Управление версионированным контентом (JSON с `MessageContent` записями). Поддерживает `getContentById`, `createContent`, `updateContentById`, `deleteContentById`, `restoreContentById`.

#### Модель версионирования

`Content` — версия контента, `MessageContent` — **неизменяемое поколение одного сообщения**.

- Ссылка на альбом сообщений живёт на `Content`: `multi messages: MessageContent { position: int64 }`. Порядок задаётся link property `position` (не порядком вставки), потому что одна строка `MessageContent` может входить в несколько версий.
- `MessageContent` — это «поколение»: `{id, text, url, prev}`. `prev` указывает на строку, которую данное поколение заменило.
- **Неизменённое сообщение не создаёт новую строку.** При обновлении версии сервис переиспользует существующий `MessageContent` (строка становится общей для обеих версий) и создаёт новую строку только для реально изменившихся сообщений.
- `prevId` в payload (`raw.files[].prevId`) — id сообщения обновляемой версии, которое заменяется. Если он не принадлежит этой версии — ответ `ContentServiceErrorCode.CONFLICT` (`CONTENT_CONFLICT`), payload считается устаревшим.
- Цепочка версий: `Content.prev` / `Content.next` (uuid-свойства). Новая версия всегда добавляется **в конец цепочки** (после её головы), поэтому обновление старой версии не ломает цепочку. Откат = `PATCH` старой версии с её значениями: строки `MessageContent` переиспользуются, новые не создаются.
- Сборка версии выполняется в одной Gel-транзакции (`ContentDatabaseProvider.transaction`).

### Plan Module (`src/plan/`)
Группировка публикаций по каналам с временными рамками. `getPlansByChannelId`, `createPlan`, `getPlanById`, `updatePlanById`, `deletePlanById`, `restorePlanById`.

### Publication Module (`src/publication/`)
Публикация контента в Telegram каналы, scheduled posting. Включает Builder pattern. `createPublication`, `getPublicationById`, `publishPublicationById`, `unpublishPublicationById`, `updatePublicatedPostByPublicationId`.

### Order Module (`src/order/`)
Управление платными действиями (`joins`, `views`, `emojis`) с интеграцией `payment-service` для проверки баланса.

## Database Schema (Gel)

### Base Types
- `Currency`, `Amount`, `Verified`, `Enabled`, `SoftDeleteble`, `Timestamp`, `Event`, `Creator`, `Owner`

### Domain Models
- `Content`, `MessageContent` — версионированный контент (см. «Модель версионирования» выше)
- `Plan` — план публикаций для канала
- `Publication` — отложенная или завершённая публикация
- `PublicationActionOrder` — заказ на платное действие (join/view/emoji)
- `PublicationActionOrderExecution` — факт выполнения заказа
- `PublicationEmoji`, `PublicationJoinsOrder`, `PublicationViewsOrder` — подтипы заказов
- `PublicationJob` — фоновый job на публикацию
- `Tag`, `Language` — справочники

## API Endpoints (gRPC)

### ContentService
- `createContent`, `getContentById`, `updateContentById`, `deleteContentById`, `restoreContentById`

### PlanService
- `getPlansByChannelId`, `createPlan`, `getPlanById`, `updatePlanById`, `deletePlanById`, `restorePlanById`

### PublicationService
- `createPublication`, `getPublicationById`, `publishPublicationById`, `unpublishPublicationById`, `updatePublicatedPostByPublicationId`

### PublicationActionOrderService
- `createPublicationJoinsOrder`, `createPublicationViewsOrder`, `createPublicationEmojisOrder`
- + соответствующие execution endpoints

## External Integrations (gRPC)

| Сервис | Порт | Использование |
|--------|------|----------------|
| Telegram | 4003 | Публикация в каналы (`publishPublicationById` → telegram.createMessageInChannel) |
| Payment | 4004 | Проверка баланса перед платным действием (Order) — **DEPRECATED, будет заменён на billing** |
| Billing | 4005 (planned) | То же, что payment, но через унифицированный API |

> **См. также:** `docs/services/PAYMENT.md`, `docs/services/BILLING.md` для понимания, как billing заменит payment.

## Build & Run

- **Build:** `pnpm --filter @kvads/cms-service build` (или `nest build --config tsconfig.build.json`)
- **Output:** `dist/main.js` (flat)
- **Start:** `node dist/main`
- **gRPC Port:** 4002

## Architecture Patterns

1. **Builder Pattern** (`publication.builder/`) — для конструирования сложных публикаций
2. **Provider Pattern** — абстракция над БД
3. **Queue-based async** (Bull/Redis) — отложенные публикации
4. **Scheduler** (NestJS Schedule) — periodic checks
5. **Soft Delete** (`isDeleted`/`deletedAt`) — не удаляем физически

## Edge Cases & Gotchas

- **Flat dist requirement:** `tsconfig.build.json` не должен содержать `rootDir: "../../../"` или path aliases в `@kvads/*` (только `@edgeql`/`@proto`). Workspace пакеты резолвятся через `node_modules`. См. `docs/services/SERVICES.md` → "Build Output Convention".
- **Deep imports:** никаких `@kvads/gel-module/dist` — только `@kvads/gel-module`.
- **Proto paths:** все proto-импорты идут через `@kvads/proto/dist/target/...` (для совместимости с плоской dist).

## Roadmap

| Когда | Что |
|-------|-----|
| Сейчас | Content/Plan/Publication/Order + gRPC к telegram/payment |
| Скоро | Заменить `payment` на `billing` в Order flow (CheckAndConsumeResource) |
| Позже | Multi-tenancy (organization context) — `org_id` во всех сущностях |
| Ещё позже | AI-генерация контента, шаблоны публикаций |
