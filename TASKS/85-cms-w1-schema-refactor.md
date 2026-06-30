# Task #85: W1 — Schema refactor (Platform enum, Channel, actor polymorphic, annotations)

**Status**: Done (merged via PR #47 → develop, 2026-06-30)
**Branch**: `85-cms-schema-refactor` (merged)
**Parent**: [[./84-cms-service-audit-refactoring.md]]

**What landed:**
- W1: ESDL `actor: tuple<platform, actorId>` for PublicationActionOrderExecution, Platform enum extended to `<Telegram, YouTube>`, 5 migrations applied
- W2: TS callers refactor in cms-service and api-gateway (parseGRPCResponse, conversion helpers)
- F2 enforcement: validated against new channelId rules
- W7: pre-existing cms-service Docker fix (missing /libs/proto symlinks + class-transformer peer dep) — discovered via CI docker logs capture

---

## Description

W1 из плана рефакторинга CMS Service. Подготовка ESDL-схемы к multi-platform (YouTube), замена Telegram-coupling полей на платформо-агностичные абстракции, добавление schema annotations для documentation, валидация `Content.raw` через `libs/content-parser`, вынос построения URL в platform-aware resolver.

## Findings

- **F1** — `PublicationChannel` ESDL defined but never used (dead schema) → DELETE
- **F2** — `Plan.channelId` propagation: OPTIONAL Plan.channelId → MUST propagate to all child Publications when set. Дизайн:
  - `Plan.channelId` опциональный (не required!)
  - Если `Plan.channelId` задан → ВСЕ Publications в плане обязаны использовать этот channelId (либо наследование, либо валидация совпадения)
  - Если `Plan.channelId` НЕ задан → каждая Publication имеет свой channelId (мультиканальный план)
  - **W1 enforcement задача:** проверить, что правило реализовано в коде; если нет — добавить в business logic (наследование + валидация при createPublication)
- **F3** — `Platform` enum = `<Telegram>` only → расширить до `<Telegram, YouTube>`
- **F4** — `PublicationActionOrderExecution.telegramAppId` → polymorphic `actor { platform, actorId }` (это MTProto session ID, не channel ID)
- **F5** — `PublicationActionOrderExecution.order` defaults to hardcoded UUID → required, no default
- **F6** — `MessageContent` leaky abstraction → `Content.raw` = canonical (validated через `libs/content-parser`), `MessageContent[]` = read-only derived projection. Устранить двустороннюю конвертацию.
- **F7** — `Content.raw: json` unvalidated → validate через `libs/content-parser` при записи
- **F19** — Hardcoded `https://t.me/...` URL в `publication.service.ts:624` → вынести в platform-aware URL resolver: `buildPublicationUrl(publication)` → Telegram URL / YouTube URL в зависимости от `channel.platform`. URL не удаляется — YouTube тоже будет иметь свою схему URL.

## Scope (high-level)

1. **`Platform` enum → `<Telegram, YouTube>`** в ESDL (compile-time enforcement, YouTube = planned)
2. **Sync proto** — обновить `Platform` enum в `libs/proto/` (cms.proto или соответствующий .proto файл). ESDL и proto должны быть синхронизированы. После изменения .proto — `pnpm generate` для регенерации `*.pb.ts`/`*.pb.js` артефактов.
3. **Add `Channel` type** — `{ platform: Platform; platformChannelId: uuid }` (hybrid: cms-owned identity, platform-owned metadata)
4. **Replace `telegramAppId` → `actor { platform, actorId }`** в `PublicationActionOrderExecution`
   - `actorId` = `telegramAppId` для Telegram, `youtubeAccountId` для YouTube
5. **F2 enforcement** — реализовать правило: если `Plan.channelId` задан, то `Publication.channelId` в create-флоу либо auto-inherit, либо валидируется на совпадение. Обновить `publication.service.ts` + добавить валидацию в dbqueries/`create-publication.edgeql`.
6. **Fix F5** — `order` field required (no default)
7. **F6 restructure** — `Content.raw` = canonical source. `MessageContent[]` — derived projection (read-only view). Убрать двустороннюю конвертацию `content.service.ts:40-77, 144-146`.
8. **Wire `Content.raw` validation through `libs/content-parser`** (валидация формы на edge-server при createPublication)
9. **Delete F1 `PublicationChannel`** — dead schema type (существует в `default.esdl:142`, но не используется в коде). Подтверждено grep'ом.
10. **F19 — platform-aware URL resolver** — новый `ChannelUrlResolver` (или модуль), который знает URL-схемы для каждой платформы. Заменить hardcoded URL в `publication.service.ts:624`.
11. **Add ESDL annotations** (`title`, `description`) to critical types: `Platform`, `Channel`, `PublicationJob`, `PublicationActionOrderExecution`, `Content`, `MessageContent`
12. **Regenerate artifacts** — после ESDL изменений запустить `pnpm generate` (регенерирует `cms.interfaces.ts`, EdgeQL types). Без этого билд сломается.
13. **Update `dbqueries/`** — 45 `.edgeql` файлов зависят от схемы. После удаления `Publication.channelId` (F2 enforcement) и добавления `actor` — обновить все затронутые запросы.
14. **Migration** — `gel migration create` + `gel migrate`. Нет production-данных → простой `create-migration` без backfill.
15. **Update dependent code** — db.provider.ts, services, controllers

## Out of scope

- Architectural decisions about `Channel` ownership (already decided: hybrid)
- API Gateway data aggregation (W6)
- YouTube-specific RPCs (will come with youtube-service)
- **ChannelSettings (new feature)** — отдельная задача #92 (W7), не входит в этот refactor
- `addResender` issue (F15) — относится к W3
- Logger bug (F17), typos (F20), debug log (F21b) — W4
- Payment self-loop (F21) — #91 investigation

## Acceptance criteria

- [ ] `Platform` enum содержит `YouTube` в ESDL И в `.proto`
- [ ] `Channel` type существует в ESDL с полями `{ platform, platformChannelId }`
- [ ] `telegramAppId` удалён, заменён на `actor { platform, actorId }`
- [ ] `PublicationChannel` (F1 dead type) удалён из ESDL
- [ ] **F2 enforcement:** `Plan.channelId` propagation работает в коде (auto-inherit или validate match при createPublication)
- [ ] **F6 restructure:** `Content.raw` — единственный canonical, `MessageContent[]` — read-only derived projection, нет двусторонней конвертации
- [ ] **F7 validation:** `Content.raw` проходит через `libs/content-parser` при записи (валидация формы)
- [ ] **F19 resolver:** URL публикации строится через platform-aware resolver (Telegram URL / YouTube URL), хардкод убран из `publication.service.ts`
- [ ] `pnpm generate` выполняется без ошибок (регенерирует `cms.interfaces.ts`)
- [ ] Все `.edgeql` файлы в `dbqueries/` обновлены (нет ссылок на удалённые поля)
- [ ] ESDL annotations добавлены к `Platform`, `Channel`, `PublicationJob`, `PublicationActionOrderExecution`, `Content`, `MessageContent`

## Verification

```bash
# 1. ESDL валиден, миграция применена
gel migration create && gel migrate

# 2. Codegen проходит
pnpm generate

# 3. Сборка пакета
pnpm --filter @kvads/cms-service build

# 4. Lint чистый
pnpm --filter @kvads/cms-service lint

# 5. Нет ссылок на удалённые поля
grep -r "telegramAppId" apps/backend/cms-service/src/  # должен вернуть 0 строк
grep -r "PublicationChannel" apps/backend/cms-service/src/  # должен вернуть 0 строк
grep -r "https://t.me" apps/backend/cms-service/src/  # должно быть 0 строк (вынесено в resolver)

# 6. Proto sync
pnpm --filter @kvads/proto build

# 7. CRITICAL: полный e2e со стеком
pnpm test:e2e:local:teardown

# 8. Все waves должны убедиться, что e2e тесты проходят
```

## References

- Parent: [[./84-cms-service-audit-refactoring.md]]
- Draft: `.omo/drafts/cms-service-audit.md` (F1, F2, F3, F4, F5, F6, F7, F19)
- Verification: `.omo/drafts/cms-service-audit-verification.md`
- Related: [[./92-cms-w7-channel-settings.md|Task #92 W7 ChannelSettings]] (parallel feature, требует Channel type от W1)

## Guardrails

- Migration must be backward-compatible (telegramAppId → actor with platform=Telegram for existing rows)
- Don't break existing proto contracts of OTHER services (auth, telegram, billing) — только cms.proto
- Use `libs/content-parser` для `Content.raw` validation (не пиши новую validation logic)
- **F19: НЕ удалять URL-логику** — вынести в resolver. Telegram URL и YouTube URL оба нужны
- **F6: НЕ удалять MessageContent** — только убрать двустороннюю конвертацию. `MessageContent[]` остаётся как projection
- F2 enforcement — НЕ делать жёсткую миграцию (Plan.channelId был optional, остаётся optional). Только enforce правило "если Plan.channelId задан → Publications должны соответствовать"