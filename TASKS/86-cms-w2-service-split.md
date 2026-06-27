# Task #86: W2 — Service split (PublicationService, OrderService)

**Status**: Backlog
**Branch**: `86-cms-service-split`
**Parent**: [[./84-cms-service-audit-refactoring.md]]

---

## Description

W2 из плана рефакторинга. Разбить oversize-сервисы на меньшие с чёткой ответственностью.

## Findings

- **F10** — `fromTgMessagesToPublication` (149 строк, 9 error paths, `'UNRECOGNISED'` typo x9) — buried in PublicationService
- **F23** — `publication.service.ts` = 689 строк (> NestJS guideline 300)
- **F24** — `order.service.ts` = 673 строки (> NestJS guideline 300)

## Scope (high-level)

### PublicationService split

Extract 3-4 sub-services:
1. **`PublicationCrudService`** — базовые CRUD-операции (createPublication, getPublicationById, updatePublicationById, deletePublicationById, getPublicationsByPlanId)
2. **`PublicationPublisherService`** — publish/unpublish flow (publishPublicationById, unpublishPublicationById, queue management)
3. **`PublicationImporter`** — вынести `fromTgMessagesToPublication` из PublicationService (отдельная ответственность: миграция данных из Telegram в CMS)
4. **`PublicationStatsService`** — order counts, completion rates (если есть — иначе inline counters)

### OrderService split

Extract 2-3 sub-services:
1. **`OrderBillingService`** — payment operations (from/to organization, balance checks)
2. **`OrderReactionService`** — Telegram reaction polling + send
3. **`OrderLifecycleService`** — order creation/transition/cancellation

### Cross-cutting

- Fix F10 typo `'UNRECOGNISED'` → `'UNRECOGNIZED'` (9 раз в publication.service.ts)
- Keep public RPC contract unchanged (controllers delegate to split services)
- DI-wiring update in `publication.module.ts` / `order.module.ts`

## Out of scope

- Schema changes (W1)
- Consumer/queue changes (W3)
- Cache layer (W5)

## Acceptance criteria

- [ ] `publication.service.ts` < 300 строк (текущий = 689)
- [ ] `order.service.ts` < 300 строк (текущий = 673)
- [ ] `fromTgMessagesToPublication` вынесен в отдельный `PublicationImporter`
- [ ] Публичный RPC-контракт не изменён (контроллеры делегируют к split-сервисам)
- [ ] Опечатка `'UNRECOGNISED'` исправлена во всех 9 местах
- [ ] Нет дублирования кода (extract = move, не copy-paste)
- [ ] DI-wiring обновлён в `publication.module.ts` и `order.module.ts`

## Verification

```bash
# 1. Сборка
pnpm --filter @kvads/cms-service build

# 2. Lint
pnpm --filter @kvads/cms-service lint

# 3. LOC проверка
wc -l apps/backend/cms-service/src/publication/publication.service.ts  # < 300
wc -l apps/backend/cms-service/src/order/order.service.ts              # < 300

# 4. Нет опечатки
grep -r "UNRECOGNISED" apps/backend/cms-service/src/  # 0 строк

# 5. E2E (если есть)
pnpm --filter @kvads/e2e-tests test:e2e
```

## References

- Parent: [[./84-cms-service-audit-refactoring.md]]
- Draft: `.omo/drafts/cms-service-audit.md` (F10, F23, F24)

## Guardrails

- No new functionality, no behavior changes
- Preserve all existing tests
- Run `pnpm --filter @kvads/cms-service lint` + `pnpm --filter @kvads/cms-service build` after each split
- Don't increase total LOC — extract means move, not copy-paste-duplicate