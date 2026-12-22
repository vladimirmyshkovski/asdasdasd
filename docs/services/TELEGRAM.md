# Telegram Service

## Description

NestJS gRPC микросервис для управления Telegram-приложениями, каналами, постами, сообщениями, ботами и аутентификацией. Это **самый большой микросервис** в проекте (30+ endpoints, 5 модулей). Обеспечивает интеграцию платформы с Telegram через MTProto клиент (grammy).

## Technology Stack

- **Framework:** NestJS
- **Database:** **Gel** (НЕ MongoDB! В `docs/DATABASE.md` была неверная информация — исправлено)
- **Transport:** gRPC (localhost:4003)
- **Queue:** Bull (Redis) — для async обработки сообщений
- **Proto:** `@kvads/proto` (telegram packages)
- **Telegram client:** `grammy` (MTProto)
- **Cache:** Redis
- **Optional:** Kafka/MQTT/NATS (указаны в package.json, но не обязательны; могут использоваться для event streaming между worker'ами)

## Modules

### TelegramApp (`src/app/`)
Управление Telegram app сессиями — phone, apiId, sessionString, 2FA password. Главный entry point для подключения к Telegram.

### TelegramAuth (`src/auth/`)
Асинхронная аутентификация — `sendCode`, `verifyCode`, `getCurrentAccount`. Использует `telegram.sendCode()` → redis state → `verifyCode()`.

### TelegramBot (`src/bot/`)
Управление ботами — token-based. Позволяет подключать ботов (отличных от user app) для автоматизации.

### TelegramChannel (`src/channel/`)
**Самый большой модуль** (30+ endpoints). Каналы, сообщения, реакции, файлы. Включает:
- Управление подписками на каналы (`joinChannelByUsername`, `leaveChannel`, `inviteToChannelByUsernames`)
- Отправка сообщений (`sendMessageToChannelsByChannelId`, `editMessageInChannelByAppId`)
- Управление сообщениями (`pinMessage`, `unpinMessage`, `deleteMessagesFromChannelByAppId`, `forwardMessages`)
- Реакции (`sendReaction`, `cancelReaction`)
- Получение контента (`getContentFromTgMessages`, `getMessageHistoryOfChannel`)

### TelegramPost (`src/post/`)
Управление постами — URL, groupedId, raw data. Удаление сообщений по ID.

### AutoImport (`src/autoimport/`)
Автоимпорт новых сообщений канала в публикации cms-service. Модуль появился в задаче #199.

- **Детекция — push (MTProto), не polling.** На клиенте приложения регистрируются хендлеры `NewMessage` и `Album` (`telegram/events`). Одно сообщение = одна публикация, альбом = одна публикация.
- **Только каналы с флагом `TelegramChannel.autoImportEnabled`.** Флаг включается RPC `SetChannelAutoImport` или полем `autoImportEnabled` в `UpdateTelegramChannelById`.
- **Лидер — только одна реплика.** Redis-lock `lock:autoimport:watcher` (TTL 30 c, heartbeat 10 c). Без этого один и тот же MTProto-сеанс открывался бы дважды.
- **Дедуп — 3 слоя:** watermark `TelegramChannel.lastImportedTgId` → детерминированный Bull job-id `autoimport:{channelId}:{groupKey}` → проверка в cms по `GetTelegramPostIdsByTgIds`.
- **Только живые события:** импортируются только сообщения, опубликованные пока watcher слушает канал. История канала не читается, поэтому сообщения, вышедшие до старта слушателя, не импортируются (в #244 убран reconcile/catch-up).
- **Watermark** двигается только после успешного импорта и только вперёд.

#### Синхронизация правок и удалений (#253)

Правка или удаление сообщения в канале — тоже изменение: базы должны его увидеть.

- **События:** watcher подписан на `EditedMessage` и `DeletedMessage` (`telegram/events`) и создаёт джобу `sync` (`autoimport-sync:{channelId}:…`). Watermark при этом **не** двигается — это не импорт.
- **Джоба `sync`:** consumer находит пост по `tgId` (`GetTelegramPostIdsByTgIds`), отправляет в cms карту `{tgId, messageContentId, deleted, edited}` и получает новые строки контента.
- **TelegramMessage:** отредактированное сообщение начинает указывать на новую строку `MessageContent` (`messageContentId`), удалённое — удаляется из поста (`deleteTelegramMessagesByIds`).
- **TelegramPost:** остаётся, если в альбоме есть сообщения (`raw.fileIds` пересобирается); удаляется, если опустел.
- **Job-id:** для правки — `edit-{tgId}-{editDate}` (вторая правка не теряется, пока первая джоба в очереди), для удаления — `del-{ids}-{ts}`.
- **Удаление без `peer`** (личные чаты) игнорируется: telegram не сообщает, где удалили сообщение. Для каналов `peer` приходит всегда.

## Database Schema (Gel)

> **Важно:** Это **НЕ MongoDB** (как ошибочно указано в старой версии `docs/DATABASE.md`).

- **TelegramApp** — `phone`, `apiId`, `apiHash`, `sessionString`, `password`, `active`
- **TelegramBot** — `token`
- **TelegramChannel** — `username`, `channelId`, `accessHash`, `raw`, `selected`, `autoImportEnabled`, `lastImportedTgId`
- **TelegramChannelInfo** — `blocked`, `hiddenPrehistory`, `participantsCount`, `adminsCount`
- **TelegramPost** — `url`, `groupedId`, `raw`
- **TelegramMessage** — `tgId`, `messageContentId`, `pinned`

## Relationships

```
TelegramApp → TelegramChannel (1:N)  // одно приложение управляет многими каналами
TelegramChannel → TelegramChannelInfo (1:1)  // дополнительная инфо о канале
TelegramChannel → TelegramPost (1:N)  // посты канала
TelegramPost → TelegramMessage (1:N)  // сообщения в посте
```

## API Endpoints (gRPC)

### AppService
- `createTelegramApp`, `deactivateById`, `deleteTelegramAppById`, `getTelegramAppById`
- `sendCodeById`, `verifyCodeById`

### ChannelService (30+ endpoints)
**Управление каналами:**
- `createTelegramChannels`, `updateTelegramChannelById`, `deleteTelegramChannelById`, `getTelegramChannelById`

**Подписки:**
- `joinChannelByUsername`, `leaveChannel`, `inviteToChannelByUsernames`, `getChannelInfo`

**Сообщения:**
- `sendMessageToChannelsByChannelId`, `editMessageInChannelByAppId`, `deleteMessagesFromChannelByAppId`
- `getMessageHistoryOfChannel`, `getMessageHistoryOfChannelByChannelId`, `getMessageHistoryOfChannelByChannelUsername`
- `getMessageContent`, `forwardMessages`

**Pin/Reaction:**
- `pinMessage`, `unpinMessage`, `getPinnedMessage`, `getAllPinnedMessages`
- `sendReaction`, `cancelReaction`, `ifUserReactedOnMessage`, `reactionsFromMessages`
- `emoticons` (список эмодзи)

**Read content:**
- `getContentFromTgMessages`

### PostService
- `getTelegramPostById`, `updateTelegramPostById`, `deleteTelegramMessagesByIds`
- `getTelegramPostIdsByTgIds` — посты канала, содержащие указанные telegram id (дедуп автоимпорта)

## External Integrations (gRPC)

| Сервис | Порт | Использование |
|--------|------|----------------|
| Auth | 4001 | Валидация токенов (для API Gateway) |
| CMS | 4002 | **Исходящий** вызов `PublicationService.AutoImportTelegramMessages` — автоимпорт публикаций. Входящий: CMS забирает контент сообщений через `getContentFromTgMessagesById` (read-only flow) |

## Build & Run

- **Build:** `pnpm --filter @kvads/telegram-service build`
- **Output:** `dist/main.js` (flat)
- **Start:** `node dist/main`
- **gRPC Port:** 4003

## Architecture Patterns

1. **Facade/Proxy Pattern** (`ProxyTelegramChannelService`) — обёртка над gRPC client
2. **Factory Pattern** (File sender factories: `photo`, `video`, `audio`, `gif`, `document`) — для отправки разных типов файлов
3. **Client Pooling** (`TelegramClientProvider`) — пул MTProto-клиентов. Клиент подключается один раз и живёт, пока его не выключат явно (см. задачу #200: прежний 10-секундный auto-destroy ломал update-луп grammy). Для «слушающих» клиентов (автоимпорт) включён ручной режим.
4. **Soft Deletes** — везде
5. **Async auth flow** — sendCode → Redis state → verifyCode (многошаговая аутентификация)

## Edge Cases & Gotchas

- **MTProto rate limits:** Telegram может блокировать аккаунт при слишком частых запросах. Не рвите и не пересоздавайте соединение: клиент живёт, пока его не выключат явно (`SetTelegramAppConnectionState`).
- **Только один watcher:** автоимпорт держит лидер-lock в Redis. Две реплики с watcher'ом = два MTProto-подключения с одной сессией.
- **Дедуп альбомов:** альбом импортируется только если он полный (id сообщений идут подряд). Неполный альбом пропускается — догонять его нечем, catch-up убран (#244).
- **Session strings:** хранятся зашифрованными в Gel. Не логируйте их!
- **2FA password:** если у аккаунта включена 2FA, `verifyCode` принимает password отдельно.
- **File uploads:** большие файлы (>50MB) загружаются через MTProto file API, а не через обычный HTTP. Используйте factories.
- **Фото в legacy-формате:** telegram отдаёт фото отредактированных сообщений без progressive-размера (`PhotoSizeProgressive`) — только обычные `PhotoSize`. `PhotoSenderFactory` берёт в таком случае самый большой обычный размер; без этого fallback скачивание падало с `PHOTO_NOT_HAS_PROGRESSIVE_FORMAT` (код 26) и синхронизация правки не проходила.

## Roadmap

| Когда | Что |
|-------|-----|
| Сейчас | Все 30+ endpoints работают, Gel storage, grammy client |
| Скоро | Auto-reconnect при разрыве соединения (FloodWait handling) |
| Позже | Webhook integration (Telegram → наш сервис) |
| Ещё позже | Multi-account orchestration (несколько TelegramApp на одну организацию) |
