# Task #92: W7 — ChannelSettings new feature (forward quota)

**Status**: Backlog
**Branch**: `92-cms-w7-channel-settings`
**Parent**: [[./84-cms-service-audit-refactoring.md]]

---

## Description

**Новая фича:** `ChannelSettings` — настройки канала для контроля количества входящих forwarded постов.

## Use case (от product owner)

Владелец канала на 100k подписчиков хочет разрешить платные forwards от других каналов, чтобы расширить аудиторию. Через `ChannelSettings` он управляет:
- Сколько forwarded постов в день принимать
- Сколько в неделю
- Сколько в месяц

Владелец исходного канала получает часть аудитории принимающего канала через клики по его постам. Это win-win: исходный канал получает трафик, принимающий — деньги за размещение.

## Domain model

```
type ChannelSettings {
  required channel: Channel;
  maxForwardsPerDay: int32;
  maxForwardsPerWeek: int32;
  maxForwardsPerMonth: int32;
  # может быть больше в будущем: pricePerForward, autoApproveFromTrusted и т.д.
}
```

ESDL annotations:
- `title := 'Channel Settings';`
- `description := 'Owner-controlled limits for incoming forwarded posts (paid placements).';`

## Findings

**Это новая фича**, не входит в 23 audited findings. Добавлена как W7 после обсуждения с product owner в рамках Task #84.

## Scope

### 1. ESDL schema (`apps/backend/cms-service/dbschema/default.esdl`)
- `type ChannelSettings { required channel: Channel; ... }`
- Связь 1-к-1 с `Channel` (или 1-ко-многим, если в будущем будут history/audit — пока 1-1)
- ESDL annotations: title + description

### 2. Proto (`libs/proto/src/source/proto/cms/cms.proto` или new file `channel-settings.proto`)
```
message ChannelSettings {
  string channelId = 1;
  int32 maxForwardsPerDay = 2;
  int32 maxForwardsPerWeek = 3;
  int32 maxForwardsPerMonth = 4;
}

message GetChannelSettingsRequest { string channelId = 1; }
message UpdateChannelSettingsRequest { ChannelSettings settings = 1; }

service ChannelSettingsService {
  rpc GetChannelSettings(GetChannelSettingsRequest) returns (ChannelSettings);
  rpc UpdateChannelSettings(UpdateChannelSettingsRequest) returns (ChannelSettings);
}
```

После изменения .proto: `pnpm generate` → регенерация `*.pb.ts`/`*.pb.js`.

### 3. dbqueries/ (`apps/backend/cms-service/dbqueries/channel-settings/`)
- `get-channel-settings.edgeql`
- `upsert-channel-settings.edgeql` (одна настройка на канал)
- `list-channels-with-settings.edgeql` (для будущих dashboard / admin views)

### 4. Service + Controller (`apps/backend/cms-service/src/channel-settings/`)
```
channel-settings/
├── channel-settings.module.ts
├── channel-settings.service.ts
├── channel-settings.controller.ts (gRPC controller, не REST)
└── providers/
    └── channel-settings.db.provider.ts
```

Сервис:
- `getChannelSettings(channelId)` — читает из БД
- `updateChannelSettings(channelId, settings)` — upsert

### 5. GraphQL aggregation (`apps/backend/api-gateway/src/`)
- `Query.channelSettings(channelId: ID!): ChannelSettings!`
- `Mutation.updateChannelSettings(input: UpdateChannelSettingsInput!): ChannelSettings!`
- gRPC client к `cms-service` (port 4002)

### 6. E2E tests (`tests/e2e/cms/channel-settings.e2e-spec.ts`)
- `GET /cms/channel-settings/{channelId}` — 200, возвращает дефолтные значения
- `PUT /cms/channel-settings` с update → возвращает обновлённые значения
- `PUT` без авторизации → 401
- (опционально) Forward quota enforcement: попытка создать N+1 forwarded post → 429/422

## Out of scope (явно)

- **Forward quota enforcement в `PublicationService`** — отдельная задача (можно сделать в W3 или как W8). W7 только даёт API для настроек, без enforcement logic.
- Auto-approval rules (например "auto-approve from channels with X subscribers") — может быть в будущем.
- Audit log настроек — если нужен, отдельная задача (через существующий механизм AuditLog из Task #41).
- `ChannelSettings` aggregation на api-gateway уровне — только базовые CRUD, не "dashboard" views.

## Dependencies

- **W1 (Task #85) must be done first** — нужен `Channel` type в ESDL
- Может идти **параллельно** с W2/W3/W4/W5/W6 (разные модули)
- Не блокирует ни одну другую волну

## Effort / Risk

- **Effort:** Medium (новый сервис, прото, GraphQL, e2e)
- **Risk:** Low (новая фича, нет миграций существующих данных)
- **Review effort:** Medium (новая область кода, не рефакторинг)

## Acceptance criteria

- [ ] `ChannelSettings` type существует в ESDL с полями: `channel, maxForwardsPerDay, maxForwardsPerWeek, maxForwardsPerMonth`
- [ ] ESDL annotations (`title`, `description`) добавлены
- [ ] Proto: `ChannelSettings` message + 2 RPC (`GetChannelSettings`, `UpdateChannelSettings`)
- [ ] `pnpm generate` регенерирует artifacts без ошибок
- [ ] `dbqueries/channel-settings/*.edgeql` — get + upsert
- [ ] `ChannelSettingsService` + `ChannelSettingsController` (gRPC) в cms-service
- [ ] GraphQL на api-gateway: `channelSettings` query + `updateChannelSettings` mutation
- [ ] **E2E тесты проходят:** `pnpm test:e2e:local:teardown`
- [ ] Migration применяется: `gel migration create && gel migrate`
- [ ] Lint чистый: `pnpm --filter @kvads/cms-service lint`
- [ ] Build пакета: `pnpm --filter @kvads/cms-service build`

## Verification

```bash
# 1. ESDL + migration
gel migration create && gel migrate

# 2. Codegen
pnpm generate

# 3. Build proto
pnpm --filter @kvads/proto build

# 4. Build cms-service
pnpm --filter @kvads/cms-service build

# 5. Build api-gateway (нужен для GraphQL)
pnpm --filter @kvads/api-gateway build

# 6. Lint
pnpm --filter @kvads/cms-service lint
pnpm --filter @kvads/api-gateway lint

# 7. CRITICAL: e2e tests
pnpm test:e2e:local:teardown

# 8. Sanity: проверить, что новый API работает
# (через supertest в e2e или через Playwright на GraphQL)
```

## References

- Parent: [[./84-cms-service-audit-refactoring.md]]
- Depends on: [[./85-cms-w1-schema-refactor.md|Task #85]] (Channel type must exist)
- Draft: `.omo/drafts/cms-service-audit.md`
- Verification: `.omo/drafts/cms-service-audit-verification.md`

## Guardrails

- **W7 = новая фича, не рефакторинг.** Не трогать существующие файлы кроме случаев, где нужно расширить (Channel type — добавить опциональную связь `settings: ChannelSettings` если нужно).
- **No quota enforcement logic в этом таске.** Только API. Forward quota enforcement = отдельный таск (может быть W8 или часть W3).
- **Не ломать существующие e2e.** Если новые тесты падают — это сигнал, что где-то regression, не подавлять.
- Использовать существующие паттерны: `ChannelSettingsService` повторяет структуру `ContentService` (или другого сервиса в cms-service). Конвенции: camelCase, ESDL-first, dbqueries/.
- Если в будущем понадобится `ChannelSettingsAuditLog` — это отдельная фича, не пихать в этот PR.