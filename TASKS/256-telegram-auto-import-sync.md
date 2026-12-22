# Task #256: telegram-service — синхронизация правок и удалений сообщений автоимпорта

**Status**: Done
**Branch**: `feature/253-telegram-auto-import-sync` (merged in PR #314 → `c04e8f7ae`)
**Source**: требование владельца — «если изменилось сообщение в канале — то нужно автоматически изменить его и в БД сервисов telegram и cms; если из группы сообщений была удалена какая-то часть — это тоже считается за изменение».

---

## Problem

Автоимпорт telegram-service работает только в одну сторону: watcher ловит `NewMessage`/`Album` и
создаёт публикацию в cms-service. Если автор канала позже **отредактировал** сообщение или
**удалил** его (в т.ч. часть альбома), базы остались со старым содержимым:

- `TelegramMessage.messageContentId` в telegram-service указывал на устаревшую строку
  `MessageContent` в cms-service;
- `Content` в cms-service оставался на старой версии, `Publication.content` — на старой версии;
- удалённые сообщения продолжали числиться в `TelegramMessage`/`MessageContent`.

Решение владельца: **в cms-service ничего не удаляется** — используется существующая система
версионирования `Content` (`Content.prev/next` + поколения `MessageContent.prev`). Изменение
создаёт **новую версию** контента, удаление — новую версию **без** удалённого сообщения.

## Scope

### cms-service — новая версия контента вместо правки/удаления

- `libs/proto/src/source/proto/cms/publication.proto` — новый RPC `SyncTelegramPostMessages`
  (запрос: `postId`, `channelId`, список сообщений `{tgId, messageContentId, deleted, edited}`;
  ответ: `publicationId`, `contentId`, `changed`, новая карта `tgId → messageContentId`).
- `src/publication/sync/publication.sync.service.ts` — новый сервис:
  1. публикация по `postId` (`getPublicationByPostId`) → текущая версия `Content`;
  2. актуальный контент отредактированных сообщений тянется из telegram-service через
     существующий RPC `GetContentFromTgMessagesById` (медиа перезаливается в MinIO — как при
     импорте);
  3. собирается `files` новой версии: `prevId` каждого сообщения = текущий `messageContentId`,
     удалённые пропускаются, изменённые получают новое поколение, неизменённые — ту же строку;
  4. `ContentService.updateContentById` → **новая версия** `Content` (одна Gel-транзакция);
  5. `PublicationService.updatePublicationById` → публикация переключается на новую версию;
  6. возвращается новая карта `tgId → messageContentId`.
- `src/publication/publication.controller.ts`, `src/publication/publication.module.ts` — новый
  RPC-обработчик и провайдер.

**В cms-service не выполняется ни одного `DELETE`** — ни `Content`, ни `MessageContent`.

### telegram-service — события правки/удаления

- `src/autoimport/autoimport.watcher.ts` — подписка на gramjs-события `EditedMessage` и
  `DeletedMessage` (в gramjs 2.26.22 оба есть; на новые сообщения они не срабатывают).
- `src/autoimport/autoimport.service.ts` — новый тип джобы `sync` + `enqueueSync()`;
  job-id детерминированный для правки (`edit-{tgId}-{editDate}`) и уникальный для удаления.
- `src/autoimport/autoimport.consumer.ts` — обработчик `sync`:
  1. пост находится по `tgId` (`getTelegramPostIdsByTgIds`), id группируются по постам;
  2. cms получает карту `{tgId, messageContentId, deleted, edited}`;
  3. `updateTelegramPostById` обновляет `messageContentId` сообщений и `raw` поста;
  4. удалённые сообщения удаляются (`deleteTelegramMessagesByIds`);
  5. если у поста не осталось сообщений — удаляется и сам `TelegramPost`.
- `src/autoimport/provider/cms.grpc.provider.ts` — вызов нового RPC.
- `src/autoimport/autoimport.module.ts` — импорт `TelegramPostModule` (доступ к постам).

Watermark канала при синхронизации **не двигается** — это не импорт.

## Итог по базам

| Таблица | Правка сообщения | Удаление сообщения |
|---|---|---|
| `MessageContent` (cms) | новое поколение (`prev` → старая строка), старая строка живёт | строка **остаётся**, просто не линкуется в новую версию |
| `Content` (cms) | новая версия, цепочка `prev/next` замкнута | новая версия без удалённого сообщения |
| `Publication` (cms) | `content` → новая версия | `content` → новая версия |
| `TelegramMessage` (tg) | `messageContentId` → новая строка | строка удаляется |
| `TelegramPost` (tg) | `raw` пересобран | остаётся, если в альбоме есть сообщения; удаляется, если опустел |

## Acceptance

- [x] правка сообщения создаёт новую версию `Content` и переключает на неё публикацию
- [x] не изменившиеся сообщения альбома переиспользуют ту же строку `MessageContent`
- [x] удаление сообщения не удаляет ничего в cms — создаётся новая версия без него
- [x] `TelegramMessage` удалённого сообщения удаляется; `TelegramPost` остаётся, если в альбоме
      есть сообщения, и удаляется, если опустел
- [x] watcher реагирует на `EditedMessage` и `DeletedMessage`, чужие каналы игнорируются
- [x] `pnpm --filter @kvads/cms-service lint` — green
- [x] `pnpm --filter @kvads/cms-service build` — green
- [x] `pnpm --filter @kvads/cms-service exec jest --maxWorkers=2` — green
- [x] `pnpm --filter @kvads/telegram-service lint` — green
- [x] `pnpm --filter @kvads/telegram-service build` — green
- [x] `pnpm --filter @kvads/telegram-service exec jest --maxWorkers=2` — green

## Notes

- `ContentComparor.calcDiff` в этом потоке не используется: диф между версиями считает сам
  cms-service при сборке версии (`resolveBases` / `isUnchanged` в `ContentService`), а
  сопоставление «было/стало» идёт по `messageContentId`.
- Новых EdgeQL-запросов не требуется — используются существующие `getPublicationByPostId`,
  `getPublicationById`, `getContentById`, `updateContentById`, `updatePublicationById`,
  `getTelegramPostIdsByTgIds`, `getTelegramPostById`, `updateTelegramPostById`,
  `deleteTelegramMessagesByIds`, `deleteTelegramPostById`.
- `DeletedMessage` в gramjs ненадёжен для личных чатов (нет `peer`) — для каналов `peer`
  приходит всегда (`Api.PeerChannel`), события без `peer` игнорируются.
- Фото отредактированного сообщения telegram отдаёт без progressive-размера
  (`PhotoSizeProgressive`) — только обычные `PhotoSize`. `PhotoSenderFactory` берёт в таком
  случае самый большой обычный размер, иначе скачивание падало с
  `PHOTO_NOT_HAS_PROGRESSIVE_FORMAT` (код 26) и синхронизация правки не проходила.
