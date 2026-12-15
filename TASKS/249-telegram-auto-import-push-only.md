# Task #249: telegram-service — автоимпорт только по живым событиям, без catch-up

**Status**: Done
**Branch**: `feature/249-telegram-auto-import-push-only`
**Source**: требование владельца — «импортировать только те сообщения, которые были выложены во время работы слушателя событий, а не вообще все новые».
**Done**: PR #307 (squash `f610f091`, 2026-12-15) — слито в `develop`.

---

## Problem

Watcher читал историю канала (`reconcile`, раз в 5 минут) и импортировал всё, что новее watermark'а. На первом запуске watermark пустой — значит в публикации попадали **20 последних сообщений канала**, в том числе опубликованные до того, как watcher начал слушать. Сообщения, вышедшие во время простоя сервиса, тоже подтягивались постфактум.

Механизм должен быть push-only: подписался на канал — получил в публикации только то, что выложили после подписки.

## Scope

- `src/autoimport/autoimport.watcher.ts` — удалён `reconcile()` (чтение истории канала), константы
  `RECONCILE_INTERVAL_MS` / `RECONCILE_LIMIT`, поле `lastReconcileAt` и зависимость
  `TelegramChannelClientProvider`: история канала больше не читается нигде в модуле.
- `src/autoimport/autoimport.module.ts` — модуль `TelegramChannelModule` больше не нужен
  (его провайдер использовал только reconcile).
- `src/autoimport/autoimport.watcher.spec.ts` — регрессия: после старта watcher'а ничего не
  импортируется (истории не читается), сообщение, пришедшее в хендлер событий, импортируется,
  сообщение чужого канала / уже импортированное / часть альбома — игнорируются.
- `docs/services/TELEGRAM.md` — раздел AutoImport: catch-up убран, описан push-only режим.

Watermark `TelegramChannel.lastImportedTgId` остаётся: он по-прежнему защищает от повторного
импорта уже импортированного сообщения (второй слой дедупа из трёх).

Инфраструктурные циклы остались: `tick()` (30 с) синхронизирует список watched-каналов с БД
(включение/выключение флага `autoImportEnabled`), `heartbeat()` (10 с) продлевает лидер-lock.
Без них флаг не подхватился бы без перезапуска, а две реплики слушали бы один сеанс.

## Acceptance

- [x] watcher не читает историю канала: `TelegramChannelClientProvider` выпилен из модуля,
      `reconcile` удалён
- [x] после старта watcher'а ничего не импортируется — только то, что приходит событием
- [x] событие `NewMessage`/`Album` импортирует сообщение (одна публикация на альбом)
- [x] `pnpm --filter @kvads/telegram-service lint` — green
- [x] `pnpm --filter @kvads/telegram-service build` — green
- [x] `pnpm --filter @kvads/telegram-service exec jest --maxWorkers=2` — green

## Known gap (не в этой задаче)

- `getMessagesHistoryOfChannelByChannelId` (channel/provider/client.provider.ts) по-прежнему
  глушит исключение (`catch (e) {}`) — это отдельный баг, он больше не прячет ошибки автоимпорта,
  но всё ещё прячет ошибки API истории сообщений.
- api-gateway не отдаёт `autoImportEnabled` в GraphQL-инпуте
  `UpdateTelegramChannelByIdInput` (см. задачу #243) — флаг ставится только прямым gRPC-вызовом.
