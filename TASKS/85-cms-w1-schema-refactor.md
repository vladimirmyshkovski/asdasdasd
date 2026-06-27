# Task #85: W1 — Schema refactor (Platform enum, Channel, actor polymorphic, annotations)

**Status**: Backlog
**Branch**: `85-cms-schema-refactor`
**Parent**: [[./84-cms-service-audit-refactoring.md]]

---

## Description

W1 из плана рефакторинга CMS Service. Подготовка ESDL-схемы к multi-platform (YouTube), замена Telegram-coupling полей на платформо-агностичные абстракции, добавление schema annotations для documentation.

## Findings

- **F1** — `PublicationChannel` ESDL defined but never used (dead schema)
- **F2** — `Plan.channelId` + `Publication.channelId` duplicate
- **F3** — `Platform` enum = `<Telegram>` only
- **F4** — `PublicationActionOrderExecution.telegramAppId` — wrong semantics (actor, not channel)
- **F5** — `PublicationActionOrderExecution.order` defaults to hardcoded UUID
- **F7** — `Content.raw: json` — no validation

## Scope (high-level)

1. **`Platform` enum → `<Telegram, YouTube>`** в ESDL (compile-time enforcement, YouTube = planned)
2. **Sync proto** — обновить `Platform` enum в `libs/proto/` (cms.proto или соответствующий .proto файл). ESDL и proto должны быть синхронизированы. После изменения .proto — `pnpm generate` для регенерации `*.pb.ts`/`*.pb.js` артефактов.
3. **Add `Channel` type** — `{ platform: Platform; platformChannelId: uuid }` (hybrid: cms-owned identity, platform-owned metadata)
4. **Replace `telegramAppId` → `actor { platform, actorId }`** в `PublicationActionOrderExecution`
   - `actorId` = `telegramAppId` для Telegram, `youtubeAccountId` для YouTube
5. **Remove `Publication.channelId`** — derive from `plan.channelId` (eliminates F2). Нет production-данных → миграция тривиальна, backfill не нужен.
6. **Fix F5** — `order` field required (no default)
7. **Wire `Content.raw` validation through `libs/content-parser`** (валидация формы на edge-server)
8. **Delete F1 `PublicationChannel`** — dead schema type (существует в `default.esdl:142`, но не используется в коде). Подтверждено grep'ом.
9. **Add ESDL annotations** (`title`, `description`) to critical types: `Platform`, `Channel`, `PublicationJob`, `PublicationActionOrderExecution`
10. **Regenerate artifacts** — после ESDL изменений запустить `pnpm generate` (регенерирует `cms.interfaces.ts`, EdgeQL types). Без этого билд сломается.
11. **Update `dbqueries/`** — 45 `.edgeql` файлов зависят от схемы. После удаления `Publication.channelId` и добавления `actor` — обновить все затронутые запросы.
12. **Migration** — `gel migration create` + `gel migrate`. Нет production-данных → простой `create-migration` без backfill.
13. **Update dependent code** — db.provider.ts, services, controllers

## Out of scope

- Architectural decisions about `Channel` ownership (already decided: hybrid)
- API Gateway data aggregation (W6)
- YouTube-specific RPCs (will come with youtube-service)

## Acceptance criteria

- [ ] `Platform` enum содержит `YouTube` в ESDL И в `.proto`
- [ ] `Channel` type существует в ESDL с полями `{ platform, platformChannelId }`
- [ ] `telegramAppId` удалён, заменён на `actor { platform, actorId }`
- [ ] `PublicationChannel` (F1 dead type) удалён из ESDL
- [ ] `pnpm generate` выполняется без ошибок (регенерирует `cms.interfaces.ts`)
- [ ] Все `.edgeql` файлы в `dbqueries/` обновлены (нет ссылок на удалённые поля)
- [ ] ESDL annotations добавлены к `Platform`, `Channel`, `PublicationJob`, `PublicationActionOrderExecution`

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
```

## References

- Parent: [[./84-cms-service-audit-refactoring.md]]
- Draft: `.omo/drafts/cms-service-audit.md` (F1-F7)
- Verification: `.omo/drafts/cms-service-audit-verification.md`

## Guardrails

- Migration must be backward-compatible (telegramAppId → actor with platform=Telegram for existing rows)
- Don't break existing proto contracts (cms.proto unchanged until next proto-regen)
- Don't touch other services (auth, telegram, billing)
- Use `libs/content-parser` for `Content.raw` validation (don't write new validation logic)