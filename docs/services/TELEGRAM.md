# Telegram Service

## Description

NestJS gRPC микросервис для управления Telegram приложениями, каналами, постами, сообщениями, ботами и аутентификацией.

## Technology Stack
- **Framework**: NestJS
- **Database**: Gel
- **Transport**: gRPC (localhost:4003)
- **Queue**: Bull (Redis)
- **Proto**: `@kvads/proto` (telegram packages)

## Modules

### TelegramApp (`src/app/`)
Управление Telegram app сессиями (phone, apiId, sessionString)

### TelegramAuth (`src/auth/`)
Асинхронная аутентификация (sendCode/verifyCode)

### TelegramBot (`src/bot/`)
Управление ботами (token-based)

### TelegramChannel (`src/channel/`)
Каналы, сообщения, реакции, файлы (30+ endpoints) - самый большой модуль

### TelegramPost (`src/post/`)
Управление постами

## Database Schema

- **TelegramApp** - phone, apiId, apiHash, sessionString, password, active
- **TelegramBot** - token
- **TelegramChannel** - username, channelId, accessHash, raw, selected
- **TelegramChannelInfo** - blocked, hiddenPrehistory, participantsCount, adminsCount
- **TelegramPost** - url, groupedId, raw
- **TelegramMessage** - tgId, messageContentId, pinned

## Relationships
```
TelegramApp → TelegramChannel (1:N)
TelegramChannel → TelegramChannelInfo (1:1)
TelegramChannel → TelegramPost (1:N)
TelegramPost → TelegramMessage (1:N)
```

## API Endpoints (gRPC)

### AppService
createTelegramApp, deactivateById, deleteTelegramAppById, getTelegramAppById, sendCodeById, verifyCodeById

### ChannelService
createTelegramChannels, updateTelegramChannelById, deleteTelegramChannelById, getTelegramChannelById, joinChannelByUsername, leaveChannel, inviteToChannelByUsernames, getChannelInfo, sendMessageToChannelsByChannelId, editMessageInChannelByAppId, deleteMessagesFromChannelByAppId, getMessageHistoryOfChannel, forwardMessages, pinMessage, unpinMessage, sendReaction, cancelReaction, getContentFromTgMessages

### PostService
getTelegramPostById, updateTelegramPostById, deleteTelegramMessagesByIds

## Build & Run

- **Build**: `nest build --config tsconfig.build.json`
- **Output**: `dist/main.js` (flat)
- **Start**: `node dist/main`
- **gRPC Port**: 4003

## Architecture Patterns
1. Facade/Proxy Pattern (ProxyTelegramChannelService)
2. Factory Pattern (File sender factories: photo, video, audio, gif, document)
3. Client Pooling (TelegramClientProvider, 10s auto-disconnect)
4. Soft Deletes
