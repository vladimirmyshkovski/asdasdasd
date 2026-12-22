# Task #199: auto-import of telegram messages as publications

**Status**: Done
**Branch**: `feature/199-auto-import-tg-publications` (PR #244)
**Depends on**: #200 (lifecycle of the MTProto client)

---

## Problem

A publication in cms-service was created only by hand. There was no way to
turn the messages of a telegram channel into publications automatically: the
telegram service knew about the channels, the cms service knew about the
publications, but nothing connected them.

The two services have separate databases (Gel branches `telegram` and `cms`),
so the link between them has to be plain ids. The chain of the import
(`TelegramMessage.messageContentId` ↔ `MessageContent.id`) only works when the
content is created **before** the post — the post stores the ids of the
created `MessageContent` rows.

## Scope

1. **Proto** (`libs/proto/src/source/proto/`)
   - `cms/publication.proto` — `AutoImportTelegramMessages` RPC.
   - `telegram/channel.proto` — `SetChannelAutoImport` RPC and the optional
     field `autoImportEnabled` of `UpdateTelegramChannelByIdRequest`.
   - `telegram/app.proto` — `SetTelegramAppConnectionState` RPC (manual
     control over the MTProto connection).
   - `telegram/post.proto` — `GetTelegramPostIdsByTgIds` RPC (duplicate check).
2. **cms-service**
   - `Publication.autoImported` + migration `00015-m1oamt4`.
   - `PublicationImporter` — the import chain and the new entry point
     `autoImportTelegramMessages` with the duplicate check.
   - The duplicate `fromTgMessagesToPublication` of `PublicationService` is
     gone: the controller calls the importer.
   - `getPublicationByPostId` query.
3. **telegram-service**
   - `TelegramChannel.autoImportEnabled` + `TelegramChannel.lastImportedTgId`
     + migration `00020-m1nfqp7`.
   - `src/autoimport/` — the watcher (push detection, leader election,
     reconcile), the consumer of the import jobs, the gRPC client of
     cms-service and the database provider.
   - New RPCs: `SetChannelAutoImport`, `GetTelegramPostIdsByTgIds`,
     `SetTelegramAppConnectionState`.
4. **Docs** — `docs/services/TELEGRAM.md`, `docs/services/CMS.md`.

## How it works

```
telegram watcher (push, grammy NewMessage/Album)
  → Bull job autoimport:{channelId}:{groupKey}   (детерминированный job-id)
  → consumer → gRPC cms AutoImportTelegramMessages
  → cms: контент → Content → TelegramPost → Plan → Publication(autoImported)
  → watermark TelegramChannel.lastImportedTgId двигается вперёд
```

Детекция — **push** (MTProto `NewMessage`/`Album`), не polling: polling
задерживал бы каждую публикацию и стоил бы лишних запросов к Telegram.

Три слоя защиты от двойного импорта:

1. **watermark** `TelegramChannel.lastImportedTgId` — сообщения не старше
   watermark'а не импортируются;
2. **детерминированный job-id** — один и тот же group попадает в очередь
   только один раз;
3. **проверка в cms** — `GetTelegramPostIdsByTgIds` + `getPublicationByPostId`
   → при дубле cms возвращает `publicationId` и `alreadyImported = true`.

## Notes

- **Только одна реплика смотрит за каналами.** Redis-lock
  `lock:autoimport:watcher` (TTL 30 c, heartbeat 10 c). Две реплики открыли бы
  один и тот же MTProto-сеанс дважды.
- **Альбом импортируется только целиком** — id сообщений альбома идут подряд
  (`max - min + 1 === count`). Неполный альбом догоняется reconcile'ом.
- **Reconcile** — раз в 5 минут сверяется история канала, сообщения новее
  watermark'а догоняются (catch-up после простоя).
- **Watermark двигается только вперёд** и только после успешного импорта.
- **`TelegramMessage.messageContentId` ↔ `MessageContent.id`** — связь между
  БД сервисов: `Publication.postId` → `TelegramPost.id`,
  `TelegramPost.messages[].messageContentId` → `MessageContent.id`,
  `Publication.content` → `Content.messages[]` → те же строки.
- **Tenant scope** передаётся в gRPC-metadata `x-organization-id` — cms-service
  перезаписывает им `organizationId` запроса и отклоняет вызов без него.

## Notes

Merged in PR #244 → `13bf88355` (2026-12-11). Follow-ups: #249 (push-only, PR #307), #251 (autoImportEnabled UI, PR #308), #256 (edit/delete sync, PR #314).

## Acceptance

- [x] `pnpm --filter @kvads/telegram-service test` — green (18 suites)
- [x] `pnpm --filter @kvads/telegram-service lint` — green
- [x] `pnpm --filter @kvads/telegram-service build` — green
- [x] `pnpm --filter @kvads/cms-service test` — green (13 suites)
- [x] `pnpm --filter @kvads/cms-service lint` — green
- [x] `pnpm --filter @kvads/cms-service build` — green
