# Task #88: W4 — Cross-cutting bug fixes

**Status**: Backlog
**Branch**: `88-cms-bugfixes`
**Parent**: [[./84-cms-service-audit-refactoring.md]]

---

## Description

W4 из плана рефакторинга. Небольшие багфиксы и интеграции с libs/content-parser.

## Findings

- **F6** — `MessageContent` leaky abstraction (`Content.raw` vs `MessageContent[]`)
- **F9** — empty `if (endDate) {}` block (covered in W3 if scheduled-unpublish scope expands; otherwise minor)
- **F11** — `publishPublicationById` swallows errors as `UNRECOGNIZED`
- **F16** — `status: '...' as unknown as PublicationStatus` (4 раза)
- **F17** — `private readonly = getLogger('ContentService')` (no property name)
- **F19** — hardcoded `https://t.me/${channel.username}/${messageId}` URL
- **F20** — `'Not enought balance'` typo (6 раз)
- **F21b** — `console.log('organizationId', organizationId)` debug log

## Out of scope (separate task)

- **F21** — Payment self-loop (из order.service.ts:295-296, 404-405, 490-491). Требует investigation бизнес-модели и payment-service контракта. Вынесено в [[./91-cms-payment-self-loop-investigation.md|Task #91]].

## Scope (high-level)

### F6 — Content.raw validation through libs/content-parser
- Import `libs/content-parser` in `content.service.ts`
- Validate `Content.raw` shape before insert
- On read, optionally round-trip through parser to normalize

### F11 — Propagate real errors (log + propagate)
- Catch block: `logger.error({ err, context }, 'publishPublicationById failed')` + return `UNRECOGNIZED`
- Не возвращать `err.message` напрямую в response (security: info leak)
- Logger уже должен быть в service (F17 fix должен быть до или вместе с F11)

### F16 — Remove `as unknown as`
- Investigate why type cast is needed (likely proto → domain enum mismatch)
- Add proper converter if proto enums don't match domain enums 1:1
- Replace all 4 occurrences

### F17 — Fix logger property name
- Line 28: `private readonly = getLogger('ContentService')` → `private readonly logger = getLogger('ContentService')`

### F19 — Platform-agnostic URL
- Move URL construction to platform-specific provider (TelegramUrlBuilder, YouTubeUrlBuilder)
- Or: extract method `buildContentUrl(platform, channelId, messageId)` with switch/strategy

### F20 — Typo
- `'Not enought balance'` → `'Not enough balance'` (6 раз в order.service.ts)

### F21b — Remove debug log
- Line 455: `console.log('organizationId', organizationId)` — удалить

## Out of scope

- Schema changes (W1)
- Service split (W2)
- Queue/consumer (W3)
- Cache (W5)

## Acceptance criteria

- [ ] `Content.raw` валидируется через `libs/content-parser` перед insert
- [ ] `publishPublicationById` логирует ошибку через `logger.error()` И возвращает `UNRECOGNIZED`
- [ ] Нет `as unknown as` cast'ов (4 occurrence удалены, заменены proper converter)
- [ ] **Нет `as any`** (антипаттерн — если без cast не работает, разобраться в типах)
- [ ] `ContentService` имеет `private readonly logger = getLogger(...)` (с именем свойства)
- [ ] `'Not enought balance'` → `'Not enough balance'` (6 мест)
- [ ] `'UNRECOGNISED'` → `'UNRECOGNIZED'` (если осталось после W2)
- [ ] `console.log('organizationId', ...)` удалён
- [ ] Hardcoded `t.me/` URL заменён на platform-aware метод

## Verification

```bash
# 1. Сборка
pnpm --filter @kvads/cms-service build

# 2. Lint
pnpm --filter @kvads/cms-service lint

# 3. Нет антипаттернов
grep -rn "as unknown as" apps/backend/cms-service/src/  # 0 строк
grep -rn "as any" apps/backend/cms-service/src/          # 0 строк
grep -rn "console.log" apps/backend/cms-service/src/      # 0 строк (только logger)

# 4. Нет опечаток
grep -rn "Not enought" apps/backend/cms-service/src/      # 0 строк
grep -rn "UNRECOGNISED" apps/backend/cms-service/src/     # 0 строк

# 5. content-parser интегрирован
grep -n "content-parser" apps/backend/cms-service/src/content/content.service.ts
```

## References

- Parent: [[./84-cms-service-audit-refactoring.md]]
- Draft: `.omo/drafts/cms-service-audit.md` (F6, F9, F11, F16, F17, F19, F20, F21, F21b)

## Guardrails

- F21 (payment self-loop) — **DO NOT auto-fix**. Confirm with user/product before changing payment logic.
- F16 — verify type contract before removing `as unknown as`
- F19 — minimal change, don't introduce full strategy pattern unless needed