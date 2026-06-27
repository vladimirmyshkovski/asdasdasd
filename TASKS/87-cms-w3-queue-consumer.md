# Task #87: W3 — Queue/Consumer refactor (durable queue, реализация handlers)

**Status**: Backlog
**Branch**: `87-cms-queue-consumer-refactor`
**Parent**: [[./84-cms-service-audit-refactoring.md]]

---

## Description

W3 из плана рефакторинга. Сделать PublicationJob источником истины для очереди (БД = durable queue, Bull = runtime dispatcher), реализовать недостающие consumer handlers, убрать unbounded setInterval.

## Findings

- **F8** — `PublicationJob` write-only (create but never read by consumer)
- **F9** — `createPublication` пустой `if (endDate) {}` — scheduled unpublish не создаётся
- **F12** — `PublicationConsumer.update` / `.unpublish` — стабы
- **F13** — `PlanConsumer` — 0 @Process handlers (dead queue)
- **F14** — `OrderConsumer` — 0 @Process handlers (dead queue)
- **F15** — `addResender` — unbounded setInterval per-call, init закомментирован

## Scope (high-level)

### 1. Make `PublicationJob` source of truth (F8)

- Add `read` flow: on service boot, query `PublicationJob WHERE status = 'Pending' AND scheduledAt <= now()` and re-enqueue to Bull
- On Bull failure, update `PublicationJob.status = 'Failed'` with `lastError` and `retryCount`
- On Bull success, update `PublicationJob.status = 'Completed'`
- Add `status` field to `PublicationJob` ESDL (подтверждено: поля НЕТ в текущей схеме `default.esdl:134` — нужно добавить. Координировать с W1 в рамках одной миграции)

### 2. Implement scheduled unpublish (F9)

- In `createPublication`, if `endDate` provided: create `PublicationJob` with `action: 'unpublish'` and `scheduledAt = endDate`
- Wire it to `PublicationConsumer.unpublish` (currently stub — see F12)

### 3. Implement stub handlers (F12)

- `PublicationConsumer.update` — currently returns `{ ...job }`. Should: fetch publication by id, call telegram-service to edit message, update `Publication.status`
- `PublicationConsumer.unpublish` — currently stub. Should: call telegram-service deleteMessage, update `Publication.status = 'Archived'`

### 4. Decide PlanConsumer / OrderConsumer (F13, F14)

Two options:
- **A. Implement**: write the missing handlers (recover lost functionality)
- **B. Delete**: if queues aren't needed, remove `@Processor` decorators + queue registration

Recommended: **A** for PlanConsumer (plan execution), **B** for OrderConsumer if not needed (audit with product first).

### 5. Fix addResender (F15)

- Replace `setInterval` per-call with a single global interval that polls all active telegramAppIds
- On service boot, restore from DB (`TelegramApp WHERE isActive = true`)
- Add cleanup on order completion (`clearInterval`)
- Uncomment init code or wire to `onModuleInit`

## Out of scope

- Schema changes (W1) — но `PublicationJob.status` field добавляется здесь, координировать миграцию с W1
- API Gateway (W6)
- Cache layer (W5)

## Acceptance criteria

- [ ] `PublicationJob` имеет поле `status` в ESDL
- [ ] При старте сервиса pending jobs из БД re-enqueue в Bull
- [ ] При Bull failure → `PublicationJob.status = 'Failed'` с `lastError` и `retryCount`
- [ ] При Bull success → `PublicationJob.status = 'Completed'`
- [ ] `createPublication` с `endDate` создаёт `PublicationJob` с `action: 'unpublish'`
- [ ] `PublicationConsumer.update` реализован (не stub)
- [ ] `PublicationConsumer.unpublish` реализован (не stub)
- [ ] `addResender` не использует per-call `setInterval` (глобальный poller)
- [ ] Решение по `PlanConsumer`/`OrderConsumer` принято и задокументировано

## Verification

```bash
# 1. Сборка
pnpm --filter @kvads/cms-service build

# 2. Lint
pnpm --filter @kvads/cms-service lint

# 3. PublicationJob.status существует в схеме
grep "status" apps/backend/cms-service/dbschema/default.esdl | grep -i publicationjob

# 4. Нет stub-возвращений в consumer'ах
grep -n "\.\.\.job" apps/backend/cms-service/src/publication/consumer/publication.consumer.ts  # 0 строк

# 5. Нет unbounded setInterval
grep -n "setInterval" apps/backend/cms-service/src/order/order.service.ts  # проверить что в цикле

# 6. E2E (не запускает telegram-service — unpublish-without-telegram не должен крашить)
pnpm --filter @kvads/e2e-tests test:e2e
```

## References

- Parent: [[./84-cms-service-audit-refactoring.md]]
- Draft: `.omo/drafts/cms-service-audit.md` (F8, F9, F12, F13, F14, F15)

## Guardrails

- Don't lose pending jobs during migration (read DB state before/after Bull changes)
- Preserve existing scheduled-publish behavior (must continue working)
- E2E tests must still pass — they don't start telegram-service, so unpublish-without-telegram must not crash
- Coordinate `PublicationJob.status` field addition with W1 (single migration)