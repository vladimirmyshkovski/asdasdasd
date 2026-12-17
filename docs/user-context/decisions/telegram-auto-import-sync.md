---
type: decision
topic: telegram-auto-import-sync
discovered_at: 2026-12-17
discovered_by: opencode
confidence: high
verified_by_user: true
applies_to: [cms-service, telegram-service]
---

# Автоимпорт: правки и удаления сообщений — только новые версии Content

**Related:** [services/CMS.md → Синхронизация правок и удалений сообщений](../../services/CMS.md),
[services/TELEGRAM.md → Синхронизация правок и удалений](../../services/TELEGRAM.md),
[content-versioning-message-sharing.md](./content-versioning-message-sharing.md)

## Context

Автоимпорт работал только в одну сторону: `NewMessage`/`Album` → публикация в
cms. Если автор канала отредактировал сообщение или удалил его (в т.ч. часть
альбома), базы оставались со старым содержимым.

Первый вариант реализации предлагал удалять записи (`TelegramMessage`,
`MessageContent`) при удалении сообщения. Владелец отклонил его: в cms ничего
не удаляется, используется существующая система версионирования `Content`.

## Decision

### cms-service — только версии

Правка и удаление создают **следующую версию** `Content`:

| Что изменилось в канале | Что происходит в cms |
|---|---|
| сообщение отредактировано | новое поколение `MessageContent` (`prev` → старая строка) |
| сообщение не менялось | та же строка `MessageContent`, общая с прежней версией |
| сообщение удалено | в новую версию не линкуется; строка остаётся в БД и в прежних версиях |

`Publication.content` переключается на новую версию. Ни одного `DELETE` в
cms — ни `Content`, ни `MessageContent`.

### telegram-service — удаляется только строка сообщения

- `TelegramMessage` удалённого сообщения удаляется (`deleteTelegramMessagesByIds`).
- `TelegramPost` остаётся, если в альбоме есть сообщения (`raw.fileIds`
  пересобирается), и удаляется, если альбом опустел.
- Отредактированное сообщение начинает указывать на новую строку
  `MessageContent` (`messageContentId`).

### Метаданные

- Медиа при правке **перезаливается** в MinIO → новый `url` → новое поколение
  `MessageContent`. Старые объекты в MinIO остаются.
- Watermark канала при синхронизации **не** двигается — это не импорт.

## Options considered

| Option | Why rejected |
|---|---|
| Удалять `MessageContent` удалённого сообщения | ломает цепочку версий и историю альбома |
| Мягкое удаление (`isDeleted`) строки `MessageContent` | владелец выбрал версионирование: строка остаётся в БД |
| Удалять весь `TelegramPost` при удалении части альбома | владелец уточнил: удаляется только строка удалённого сообщения, пост живёт, пока в альбоме есть сообщения |
| Не перезаливать медиа при правке подписи | нельзя отличить «файл не менялся» — в БД нет telegram file id; выбран простой и всегда верный вариант |

## Gotchas found while implementing

- `ContentService.updateContentById` требует, чтобы `raw.files[].prevId`
  принадлежал обновляемой версии — иначе `CONTENT_CONFLICT`. Поэтому база
  новой версии всегда строится из строк текущей версии.
- `Content` — версия, а не «контент вообще»: публикация всегда указывает на
  конкретную версию. Новая версия не меняет предыдущие.
- Сопоставление «строка контента ↔ telegram-сообщение» живёт в telegram-side
  (`TelegramMessage.messageContentId`), поэтому cms получает карту
  `{tgId, messageContentId}` от telegram-service.
