# Task #90: W6 — API Gateway channel data aggregation

**Status**: Backlog
**Branch**: `90-api-gateway-channel-aggregation`
**Parent**: [[./84-cms-service-audit-refactoring.md]]

---

## Description

W6 из плана рефакторинга. API Gateway склеивает данные каналов из cms-service + platform-service для UI.

## Architectural decision (from task #84)

**Hybrid channel ownership:**
- `cms-service` хранит `Channel { platform: Platform; platformChannelId: uuid }` (минимальная идентификация)
- `telegram-service` / `youtube-service` хранят метаданные каналов (username, follower count, аватар, и т.п.)
- **API Gateway делает склейку** через GraphQL field resolvers: для `Channel.platformChannelId` → RPC в platform-service → resolve `channelMetadata`

## Why API Gateway (not cms-service)

- cms-service не должен знать о telegram-specific / youtube-specific данных
- API Gateway — единственная точка, которая знает про все сервисы
- GraphQL schema на API Gateway — естественное место для cross-service полей

## Scope (high-level)

1. **Add `Channel` type to GraphQL schema** (api-gateway) — extends cms-owned Channel
2. **Field resolver for `channelMetadata`** — based on `channel.platform`, call:
   - `Telegram → telegramChannelService.getTelegramChannelById({ id })`
   - `YouTube → youtubeChannelService.getYouTubeChannelById({ id })` (when exists)
3. **Resolver registration** in api-gateway resolvers module
4. **Error handling** — what if platform-service is down? Return null metadata? Throttle?
5. **Caching** at API Gateway level (optional — separate from CMS cache W5)

## Dependencies

- **W1 (Task #85)** must be merged first — `Channel` type must exist in cms-service
- **YouTube Service** (Task #? — future) — for `getYouTubeChannelById` resolver

## Out of scope (this task)

- YouTube Service itself
- cms-service changes (W1 handles cms-side Channel type)
- Cache at cms-service (W5)

## Acceptance criteria

- [ ] GraphQL type `Channel` имеет field resolver `channelMetadata`
- [ ] Для `platform = Telegram` → RPC в `telegram-service.getTelegramChannelById`
- [ ] Для `platform = YouTube` → resolver существует, возвращает null (youtube-service ещё не существует)
- [ ] При недоступности platform-service → `channelMetadata` возвращает null (не крашит запрос)
- [ ] Resolver зарегистрирован в api-gateway resolvers module

## Verification

```bash
# 1. Сборка api-gateway
pnpm --filter @kvads/api-gateway build

# 2. Lint
pnpm --filter @kvads/api-gateway lint

# 3. Resolver существует
grep -rn "channelMetadata" apps/backend/api-gateway/src/

# 4. GraphQL schema валидна (проверяется при сборке api-gateway — Apollo autoSchemaFile)
```

## References

- Parent: [[./84-cms-service-audit-refactoring.md]]
- Related: [[./84-cms-service-audit-refactoring.md]] Q2 decision

## Guardrails

- Don't add HTTP/gRPC calls to cms-service from api-gateway for channel metadata — use platform-service directly
- Don't bypass cms-service for Channel CRUD — cms is the source of truth for the relationship
- When YouTube Service is added: add resolver, don't break existing Telegram flow