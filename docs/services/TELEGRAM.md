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

## Database Schema (Gel)

> **Важно:** Это **НЕ MongoDB** (как ошибочно указано в старой версии `docs/DATABASE.md`).

- **TelegramApp** — `phone`, `apiId`, `apiHash`, `sessionString`, `password`, `active`
- **TelegramBot** — `token`
- **TelegramChannel** — `username`, `channelId`, `accessHash`, `raw`, `selected`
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

## External Integrations (gRPC)

| Сервис | Порт | Использование |
|--------|------|----------------|
| Auth | 4001 | Валидация токенов (для API Gateway) |
| CMS | 4002 | Получение контента для публикации (read-only flow) |

## Build & Run

- **Build:** `pnpm --filter @kvads/telegram-service build`
- **Output:** `dist/main.js` (flat)
- **Start:** `node dist/main`
- **gRPC Port:** 4003

## Architecture Patterns

1. **Facade/Proxy Pattern** (`ProxyTelegramChannelService`) — обёртка над gRPC client
2. **Factory Pattern** (File sender factories: `photo`, `video`, `audio`, `gif`, `document`) — для отправки разных типов файлов
3. **Client Pooling** (`TelegramClientProvider`, 10s auto-disconnect) — управление пулом MTProto клиентов
4. **Soft Deletes** — везде
5. **Async auth flow** — sendCode → Redis state → verifyCode (многошаговая аутентификация)

## Edge Cases & Gotchas

- **MTProto rate limits:** Telegram может блокировать аккаунт при слишком частых запросах. Используйте `Client Pooling` с задержками.
- **Session strings:** хранятся зашифрованными в Gel. Не логируйте их!
- **2FA password:** если у аккаунта включена 2FA, `verifyCode` принимает password отдельно.
- **File uploads:** большие файлы (>50MB) загружаются через MTProto file API, а не через обычный HTTP. Используйте factories.

## Roadmap

| Когда | Что |
|-------|-----|
| Сейчас | Все 30+ endpoints работают, Gel storage, grammy client |
| Скоро | Auto-reconnect при разрыве соединения (FloodWait handling) |
| Позже | Webhook integration (Telegram → наш сервис) |
| Ещё позже | Multi-account orchestration (несколько TelegramApp на одну организацию) |
