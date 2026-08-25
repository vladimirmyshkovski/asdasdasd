# Agent Implementation Guide

## Обзор

Данный документ — пошаговое руководство для AI-агентов по добавлению фич во всех слоях архитектуры (Gel → Astro).

**Как использовать:**
1. Определите тип изменения (добавление поля, метода, переключателя, вычисляемого свойства)
2. Следуйте инструкциям для каждого слоя последовательно
3. Используйте реальные сниппеты кода как референс
4. Запускайте команды генерации после каждого слоя

---

## Definition of Done (ОБЯЗАТЕЛЬНО)

**НЕ СТАВЬ `[x]` на задачу, пока не выполнены ВСЕ три проверки end-to-end.** "Файлы созданы" ≠ "система работает". Этот раздел защищает от failure mode "70% completion", когда агенты рапортуют о завершении, но реальный пользовательский flow не работает.

### 1. GraphQL операция возвращает реальные данные

```bash
# Поднять api-gateway + auth-service + необходимые микросервисы
pnpm --filter api-gateway start:dev &

# Проверить через curl, что операция работает end-to-end
curl -X POST http://localhost:3000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"query": "{ getOrganizations { id name } }"}'
```

**Ожидаемый результат**: JSON с полем `data.getOrganizations` (массив объектов), БЕЗ `errors[]`. Если `errors[]` или HTTP 500 — Resolver не подключён, gRPC client не зарегистрирован, или proto RPC не существует. Возвращайся к Слою 5 (API Gateway).

### 2. Frontend страница рендерит реальные данные

```bash
# Поднять frontend
pnpm --filter @kvads/app start:dev &

# В браузере (или Playwright):
# 1. Открыть http://localhost:4321/organizations
# 2. Проверить, что таблица отображает строки (не пустая, не "Loading...", не HTTP 500)
# 3. Кликнуть "Create Organization" → заполнить форму → submit
# 4. Проверить, что новая организация появилась в таблице
```

### 3. Integration test или manual smoke проходит

- Если есть e2e test для фичи — `pnpm --filter <service> test:e2e` → PASS
- Если нет — выполнить ручной smoke по основному use case (3-5 ключевых шагов)

### Правило

> **Если хотя бы одна проверка падает — задача НЕ завершена.** Возвращайся к шагам, которые не доделал. В 80% случаев это: Resolver в api-gateway, gRPC client registration в `*.module.ts`, proto generation, или Module registration в `app.module.ts`. Используй чеклист из секции "Антипаттерн: backward deletion" ниже.

---

## Data Flow Diagram (7 слоёв)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    USER (Browser)                                       │
└────────────────────────────────────────────────────────────────────────────────────────┬┘
                                                                                          │
                                                                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              ASTRO FRONTEND (Astro)                                      │
│  pages/cms/publications/index.astro                                                     │
│  getPublicationsByPlanId() → GraphQL API → HATEOAS navigation                           │
└────────────────────────────────────────────────────────────────────────────────────────┬┘
                                                                                          │
                                                                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                           API GATEWAY (GraphQL + REST)                                   │
│  src/cms/publication/publication.resolver.ts                                             │
│  Resolver → Service → gRPC                                                              │
│  @UseGuards(GqlAuthGuard)                                                               │
└────────────────────────────────────────────────────────────────────────────────────────┬┘
                                                                                          │
                                                                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              CMS SERVICE (NestJS + Gel)                              │
│  src/publication/publication.service.ts                                                  │
│  Controller → Service → DBProvider                                                      │
└────────────────────────────────────────────────────────────────────────────────────────┬┘
                                                                                          │
                                                                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              Gel (PostgreSQL-backed)                                  │
│  dbschema/default.esdl                                                                  │
│  type Publication, type Content, type Plan, computed properties                            │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Слой 1: Gel Schema

### Где добавлять
`apps/backend/cms-service/dbschema/default.esdl`

### Конвенция именования (ОБЯЗАТЕЛЬНО)

**Все имена полей в ESDL — camelCase.** Никогда не используй snake_case в определении полей, типов, скаляров, вычисляемых свойств.

Правильно ❌ (snake_case, НЕЛЬЗЯ):
```sql
# НЕПРАВИЛЬНО
type Organization {
  account_id: uuid;
  created_at: datetime;
  org_name: str;
}
```

Правильно ✅ (camelCase, ОБЯЗАТЕЛЬНО):
```sql
# ПРАВИЛЬНО
type Organization {
  accountId: uuid;
  createdAt: datetime;
  orgName: str;
}
```

**Почему:** Gel/EdgeDB генерирует из ESDL TypeScript-типы и EdgeQL-функции. Если поле `account_id` — TypeScript получит `account_id`, и цепочка snake_case пойдёт во все слои (EdgeQL запросы → TypeScript код → proto → GraphQL). camelCase в схеме = camelCase везде.

### Синтаксис

**Тип с полем:**
```sql
type Publication extending base::Timestamp, base::Event, base::SoftDeleteble {
  channelId: uuid;
  postId: uuid;
  content: Content;
  required plan: Plan;
  required status: PublicationStatus {
    default := PublicationStatus.Created;
  }

  # Добавляем новое поле priority
  required priority: int32 {
    default := 0;
  }
}
```

**Enum:
```sql
scalar type PublicationStatus extending enum<
  Archived,
  Created,
  Planned,
  Published
>;
```

**Вычисляемые свойства:
```sql
# Из Publication в default.esdl
totalOrdersCount := count(.orders);
completedOrdersCount := count(.completedOrders);
archivedOrdersCount := count(.archivedOrders);
```

**Пример фильтра в вычисляемом свойстве:
```sql
archivedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Archived ));
completedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Completed ));
```

---

## Слой 2: EdgeQL Query

### Где создавать
`apps/backend/cms-service/dbqueries/{entity}/`

### Конвенция именования (ОБЯЗАТЕЛЬНО)

**Все имена параметров EdgeQL запросов — camelCase.** Это прямое следствие конвенции из Layer 1: если поле в ESDL названо `channelId`, то `$channelId` — единственно правильное имя параметра.

Правильно ❌ (snake_case, НЕЛЬЗЯ):
```edgeql
# НЕПРАВИЛЬНО — параметры в snake_case
with
  org := (select Organization filter .id = <uuid>$organization_id)
insert Member {
  organization := org,
  account := (select Account filter .id = <uuid>$account_id)
}
```

Правильно ✅ (camelCase, ОБЯЗАТЕЛЬНО):
```edgeql
# ПРАВИЛЬНО — параметры в camelCase
with
  org := (select Organization filter .id = <uuid>$organizationId)
insert Member {
  organization := org,
  account := (select Account filter .id = <uuid>$accountId)
}
```

**Rule of thumb:** имена параметров EdgeQL-запроса должны совпадать с именами полей в ESDL-схеме. Если в ESDL поле `channelId` — в запросе `$channelId`. Если `createdAt` — `$createdAt`.

### Синтаксис из реального файла

**Файл:** `apps/backend/cms-service/dbqueries/publication/createPublication.edgeql`

```edgeql
with
  startDate := <optional str>$startDate,
  endDate := <optional str>$endDate,

insert Publication {
  channelId := <optional uuid>$channelId,
  content := (select Content filter Content.id = <uuid>$contentId),
  plan := (select Plan filter Plan.id = <uuid>$planId),
  postId := <optional uuid>$postId,
  startAt := to_datetime(startDate) if len(startDate) > 5
    else datetime_of_statement(),
  endAt := to_datetime(endDate) if len(endDate) > 5
    else datetime_of_statement(),
  status := <PublicationStatus>$status
}
```

### Паттерн: Пагинация
```edgeql
# Параметры offset и limit
with
  offset := <optional int64>$offset ?? 0,
  limit := <optional int64>$limit ?? 10,

select Publication
limit limit
offset offset
```

### Генерация

```bash
cd apps/backend/cms-service/
pnpm generate:edgeql
```

### ⚠️ ПОЛНЫЙ PIPELINE (Source → Runtime) — ОБЯЗАТЕЛЬНО ПОНЯТЬ

Это **самый недооценённый footgun проекта**. Если ты не знаешь весь pipeline, ты потратишь часы на debugging.

```
┌─────────────────────────────────────────────────────────────────────┐
│ SOURCE (ручное редактирование)                                       │
│   apps/backend/cms-service/dbqueries/{entity}/*.edgeql                │
│   Например: dbqueries/plan/createPlan.edgeql                          │
└──────────────────────────────────┬──────────────────────────────────┘
                                   │  pnpm generate:edgeql:queries
                                   │  (= npx @gel/generate queries
                                   │     --file ./edgeql/queries
                                   │     --target cjs --force-overwrite)
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│ GENERATED OUTPUT (две параллельные ветки)                              │
│                                                                       │
│  1. edgeql/queries.js     — runtime function (CommonJS)               │
│  2. edgeql/queries.d.ts   — type declarations для tsc                 │
│                                                                       │
│  ⚠️ ОБА файла нужны в working tree ДО запуска tsc-build!              │
│  Если их нет → TS2307: Cannot find module '@edgeql/queries'           │
└──────────────────────────────────┬──────────────────────────────────┘
                                   │  import { createPlan } from '@edgeql/queries';
                                   │  в src/**/*.ts (через tsconfig.paths)
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│ tsc КОМПИЛЯЦИЯ (nest build)                                          │
│                                                                       │
│  tsconfig.paths: "@edgeql/*": ["./edgeql/*"]                          │
│                                                                       │
│  ⚠️ ВАЖНО: tsc НЕ переписывает require() в dist для paths с           │
│  wildcard! dist/main.js будет содержать:                              │
│  const x_1 = require("@edgeql/queries");   ← preserved, не relative!  │
│                                                                       │
│  (Для comparison: раньше исходники использовали                       │
│   import ... from '../../../edgeql/queries'                            │
│   и tsc давал require("../../../edgeql/queries") — runtime работает.)  │
└──────────────────────────────────┬──────────────────────────────────┘
                                   │  Node.js module resolution
                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│ RUNTIME                                                              │
│                                                                       │
│  Node ищет "@edgeql/queries" в:                                       │
│    1. ./node_modules/@edgeql/queries  ← не существует                 │
│    2. ../node_modules/@edgeql/queries ← не существует                 │
│    3. ../../../node_modules/@edgeql/queries ← не существует            │
│                                                                       │
│  💥 Cannot find module '@edgeql/queries'                              │
│  → cms-service exit(1) при старте                                    │
│  → api-gateway /health → 503                                         │
│  → e2e wait-ready.sh timeout → тесты не стартуют                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Как правильно собирать

**ТРИ пути**, любой из них валиден:

#### Путь 1 (production): postinstall генерирует перед build
```dockerfile
# apps/backend/{service}/Dockerfile
RUN pnpm install --frozen-lockfile   # БЕЗ --ignore-scripts!
RUN pnpm --filter {service} build
```
postinstall = `pnpm generate || true` → генерирует `edgeql/queries.js` + `.d.ts`.
**Работает потому что tsc находит файл по tsconfig.paths (он существует)** → relative path в dist → runtime ОК.

#### Путь 2 (local dev): файлы в git, working tree должен их содержать
```bash
# После clone/reset:
git checkout HEAD -- apps/backend/cms-service/edgeql/queries.js \
                      apps/backend/cms-service/edgeql/queries.d.ts

# Затем docker build — COPY apps/ увидит файлы
```
⚠️ `.gitignore` имеет `edgeql` (исключает всю директорию), но `queries.{js,d.ts}` **force-added** через `git add -f`.

#### Путь 3 (local dev fallback): symlink в node_modules
```dockerfile
# infra/local/services/{service}/Dockerfile.dev
RUN mkdir -p /workspace/node_modules/@edgeql && \
    ln -sf /workspace/apps/backend/{service}/edgeql/queries.js \
           /workspace/node_modules/@edgeql/queries.js
```
Только если файлы уже в `edgeql/` директории.

### Что делать, если упало

| Симптом | Причина | Фикс |
|---------|---------|------|
| `pnpm build` → `TS2307: Cannot find module '@edgeql/queries'` | `edgeql/queries.{js,d.ts}` отсутствуют в working tree | `git checkout HEAD -- apps/backend/{service}/edgeql/queries.{js,d.ts}` |
| `Cannot find module '../../../edgeql/queries'` at runtime (в Docker) | edgeql/queries.js не скопирован в image | Используй Путь 1 или 2; проверить `docker run --rm IMAGE ls .../edgeql/queries*` |
| `Cannot find module '@edgeql/queries'` at runtime (dist содержит `@edgeql/queries`) | dist был скомпилирован с tsconfig.paths wildcard, runtime Node не резолвит | Используй Путь 1 (postinstall) чтобы tsc выдал relative path в dist |

### Что НЕ работает (типичные ошибки)

- ❌ `--ignore-scripts` в pnpm install — postinstall не запустится, queries не сгенерируются
- ❌ `git clean -fdx` — удалит force-added queries файлы
- ❌ `git reset --hard` — удалит неотслеживаемые queries
- ❌ Ручной `rm -rf dist && pnpm build` без пересборки image — queries не появятся

### Связанные файлы

- `apps/backend/{service}/.gitignore` — содержит `edgeql` (исключает всю директорию)
- `apps/backend/{service}/package.json` — postinstall: `pnpm generate || true`
- `tsconfig.json` — paths `"@edgeql/*": ["./edgeql/*"]`
- `infra/local/base.Dockerfile` — `pnpm install --frozen-lockfile --ignore-scripts` (отключает postinstall!)
- `apps/backend/{service}/Dockerfile` (production) — `pnpm install --frozen-lockfile` (БЕЗ --ignore-scripts)
- `infra/local/services/{service}/Dockerfile.dev` (local) — нужно настроить, см. §149 / `infra/local/services/cms-service/Dockerfile.dev`

---

## Слой 3: Proto

### Где добавлять
`libs/proto/src/source/proto/cms/publication.proto`

### Синтаксис из реального файла

**Service definition:
```protobuf
service PublicationService {
  rpc CreatePublication (CreatePublicationRequest) returns (CreatePublicationResponse) {}
  rpc GetPublicationById (GetPublicationByIdRequest) returns (GetPublicationByIdResponse) {}
  rpc GetPublicationsByPlanId (GetPublicationsByPlanIdRequest) returns (GetPublicationsByPlanIdResponse) {}
  rpc UpdatePublicationById (UpdatePublicationByIdRequest) returns (UpdatePublicationByIdResponse) {}
  rpc DeletePublicationById(DeletePublicationByIdRequest) returns (DeletePublicationByIdResponse) {}
  rpc PublishPublicationById(PublishPublicationByIdRequest) returns (PublishPublicationByIdResponse) {}
}
```

**Enum ошибок:
```protobuf
enum PublicationServiceErrorCode {
  PUBLICATION_DOES_NOT_EXIST = 0;
  PLAN_DOES_NOT_EXIST = 1;
  CONTENT_DOES_NOT_EXIST = 2;
  CHANNEL_DOES_NOT_EXIST = 3;
  POST_DOES_NOT_EXIST = 4;
  INVALID_START_DATE = 5;
  INVALID_END_DATE = 6;
  INVALID_ID = 7;
  IS_NOT_DELETED = 8;
  PUBLICATION_IS_ALREADY_PUBLISHED = 9;
  PUBLICATION_NOT_HAS_CONTENT = 10;
  PASSED_OLD_CONTENT = 12;
}
```

**Request/Response message:
```protobuf
message UpdatePublicationByIdRequest {
  string id = 1;
  string planId = 2;
  optional string channelId = 3;
  optional string postId = 4;
  string contentId = 5;
  optional string startDate = 6;
  optional string endDate = 7;
  optional string status = 8;
}

message UpdatePublicationByIdResponse {
  oneof response {
    UpdatePublicationByIdSuccessResponse success = 1;
    UpdatePublicationByIdErrorResponse error = 2;
  }
}
```

### Генерация
```bash
cd libs/proto/
pnpm generate:proto:cms
```

---

## Слой 4: Service Layer (cms-service)

### Controller
**Файл:** `apps/backend/cms-service/src/publication/publication.controller.ts`

```typescript
@Controller()
@PublicationServiceControllerMethods()
export class PublicationController implements PublicationServiceController {
  constructor(private readonly publicationService: PublicationService) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    const publicationDirector: PublicationDirector = new PublicationDirector();
    const success = await this.publicationService.createPublication(request);
    if (success) {
      return { success };
    }
    return {
      error: {
        code: PublicationServiceErrorCode.UNRECOGNIZED,
        message: '',
      },
    };
  }
}
```

### Service
**Файл:** `apps/backend/cms-service/src/publication/publication.service.ts`

```typescript
@Injectable()
export class PublicationService {
  private logger = logger;
  constructor(
    private schedulerRegistry: SchedulerRegistry,
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly publicationJobDatabaseProvider: PublicationJobDatabaseProvider,
    private readonly telegramChannelGrcpServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly contentService: ContentService,
    private readonly planService: PlanService,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, channelId, postId, startDate, endDate } = request;
    const { id } = await this.publicationDatabaseProvider.createPublication(request);
    // ... business logic
    return { id };
  }
}
```

### DBProvider
**Файл:** `apps/backend/cms-service/src/publication/provider/db.provider.ts`

```typescript
@Injectable()
export class PublicationDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createPublication(
    request: CreatePublicationInputDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, channelId, startDate, endDate, postId, status } = request;
    const { id } = await createPublication(this.$gel.client, {
      contentId,
      channelId,
      planId,
      postId,
      startDate: startDate ? startDate : toEdgedbDate(new Date(Date.now())),
      endDate: endDate ? endDate : toEdgedbDate(new Date(Date.now())),
      status: status == undefined ? 'Created' : (status as PublicationStatus),
    });
    return { id };
  }

  async getPublicationById(
    request: GetPublicationByIdArgs,
    auth?: { token: string },
  ): Promise<GetPublicationByIdReturns | null> {
    return await getPublicationById(
      this.$gel.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
  }
}
```

---

## GraphQL Schema Pipeline

**КРИТИЧЕСКИ ВАЖНО**: GraphQL схема в этом проекте существует в **3 разных представлениях**, которые должны быть синхронизированы. Нарушение порядка = сломанный код. Этот раздел объясняет весь pipeline.

### Три представления одной схемы

```
┌────────────────────────────────────────────────────────────────────────────┐
│  1. NestJS Decorators (code-first)                                         │
│     apps/backend/api-gateway/src/{module}/{entity}/*.resolver.ts           │
│     apps/backend/api-gateway/src/{module}/{entity}/models/*.model.ts       │
│     @ObjectType, @InputType, @Resolver, @Query, @Mutation                  │
│     ↓ NestJS GraphQLModule c autoSchemaFile                                │
└──────────────────────────────────────────────────────────────────────────┬─────┘
                                                                            │
                                                                            ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  2. SDL Schema (auto-generated файл)                                      │
│     apps/backend/api-gateway/src/schema.gql                                │
│     Генерируется NestJS при старте/билде из decorators                    │
│     Коммитится в git как артефакт (для codegen)                            │
└──────────────────────────────────────────────────────────────────────────┬─────┘
                                                                            │
                                                                            ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  3. Generated Types (через graphql-codegen)                                │
│     libs/gql/src/__generated__/                                            │
│     Генерируется через `pnpm --filter @kvads/gql generate`                │
│     gql.ts: типизированный gql() tag                                       │
│     graphql.ts: TypeScript типы для всех операций                          │
└────────────────────────────────────────────────────────────────────────────┘
```

### Как это работает (пошагово)

**Шаг 1: NestJS Decorators → schema.gql**

`apps/backend/api-gateway/src/app.module.ts:21`:
```typescript
GraphQLModule.forRoot<ApolloDriverConfig>({
  driver: ApolloDriver,
  include: [CmsModule, MediaModule, TelegramModule, PaymentModule],
  autoSchemaFile: join(process.cwd(), 'src/schema.gql'),  // ← auto-gen
  sortSchema: true,
})
```

`autoSchemaFile` означает, что NestJS **автоматически** генерирует `schema.gql` из всех `@ObjectType`, `@InputType`, `@Query`, `@Mutation` decorators при старте приложения или при `pnpm build`. Файл пересоздаётся каждый раз — **не редактируйте его вручную**.

**Шаг 2: schema.gql → __generated__/**

`libs/gql/codegen.ts`:
```typescript
const config: CodegenConfig = {
  schema: '../../apps/backend/api-gateway/src/schema.gql',
  documents: ['src/api/**/*.{ts,tsx}'],
  generates: {
    './src/__generated__/': {
      preset: 'client',
      presetConfig: { gqlTagName: 'gql' },
    }
  }
};
```

`pnpm --filter @kvads/gql generate` запускает `graphql-codegen`, который:
1. Парсит `schema.gql` — извлекает все типы, queries, mutations, inputs
2. Сканирует `libs/gql/src/api/**/*.ts` — находит существующие `gql(...)` вызовы
3. Генерирует `__generated__/gql.ts` — типизированную `gql()` функцию
4. Генерирует `__generated__/graphql.ts` — TypeScript типы

**Шаг 3: Frontend queries → __generated__/**

```typescript
// libs/gql/src/api/cms/publication/queries/getPublicationById.ts
import { gql } from '../../../../__generated__';
import { QueryGetPublicationByIdArgs } from '../../../../__generated__/graphql';
//                                                  ↑ типы ИЗ codegen
```

`gql` tag function обёрнут так, что TypeScript проверяет:
- **Существование операции** в schema (`getPublicationById` — должен быть в `type Query`)
- **Совпадение аргументов** с сигнатурой (`$id: ID!` — тип из schema)
- **Структуру selection set** (поля должны существовать в возвращаемом типе)

### ⚠️ Порядок операций (ОБЯЗАТЕЛЬНЫЙ)

При добавлении **новой** GraphQL операции (Query/Mutation/ObjectType/InputType):

```
1. Написать Resolver + Model с NestJS decorators     (Слой 5)
2. pnpm --filter api-gateway build                   (генерирует schema.gql)
3. pnpm --filter @kvads/gql generate                 (генерирует __generated__/)
4. Написать frontend query в libs/gql/src/api/...    (Слой 6) — теперь gql() работает
5. Использовать query в Astro странице              (Слой 7)
```

**Пропуск любого шага = сломанный код**:
- Без шага 2: `schema.gql` не содержит операции → codegen не сгенерирует типы → шаг 4 падает
- Без шага 3: `__generated__/` отсутствует → `import { gql } from '...__generated__'` падает

### ⚠️ Распространённая ошибка: "Frontend Query для несуществующей операции"

**Симптомы**:
- `pnpm build` падает: `Could not resolve "../../../../../__generated__"` (директория не существует)
- Или: `Type "Query" has no field "getCurrentAccount"` (codegen не нашёл операцию)

**Root cause**:
1. Frontend query написан **ДО** того, как backend Resolver добавлен
2. **ИЛИ** `pnpm generate` никогда не запускался → `__generated__/` не создан
3. **ИЛИ** операция добавлена в Resolver, но `pnpm build` не запускался → `schema.gql` не обновлён

**Fix**: следовать порядку 1→2→3→4→5 выше. Проверить:
```bash
# 1. Операция в Resolver?
grep -A 5 "@Query\|@Mutation" apps/backend/api-gateway/src/{module}/{entity}/*.resolver.ts

# 2. schema.gql содержит операцию? (после pnpm build)
grep "myNewOperation" apps/backend/api-gateway/src/schema.gql

# 3. __generated__/ существует и содержит типы? (после pnpm generate)
ls libs/gql/src/__generated__/
grep "MyNewOperation" libs/gql/src/__generated__/graphql.ts
```

### Когда запускать `pnpm generate`

| Когда | Зачем |
|-------|-------|
| После добавления `@Query` / `@Mutation` | Новая операция появится в типах |
| После добавления поля в `@ObjectType` | Поле появится в типах response |
| После добавления `@InputType` | Input типы появятся в codegen |
| **НЕ запускать** без изменений в backend | Лишний шум в git diff |
| **НЕ редактировать** `__generated__/` вручную | Файлы пересоздаются |

### Проверка перед написанием frontend query

```bash
# Backend: операция есть в schema.gql?
grep "myOperation" apps/backend/api-gateway/src/schema.gql

# Codegen: типы сгенерированы?
ls libs/gql/src/__generated__/gql.ts libs/gql/src/__generated__/graphql.ts
```

Если оба прошли — можно писать query. Если нет — вернуться к шагам 1-3.

### Дополнительные ресурсы

- `docs/libs/GQL.md` — детали по `libs/gql` (Apollo Client, client.ts, structure)
- `libs/gql/codegen.ts` — конфиг codegen
- `apps/backend/api-gateway/src/app.module.ts:21` — `autoSchemaFile` setup

---

## ⚠️ Антипаттерн: backward deletion (ЗАПРЕЩЕНО)

**НИКОГДА не удаляй код верхнего слоя, если нижний слой незавершён.** Правильное действие — backward-fill: дозаполнить нижние слои, чтобы цепочка стала end-to-end рабочей.

### Пример failure mode (то, что НЕЛЬЗЯ делать)

```
Шаг 1: Написал frontend query в libs/gql/src/api/auth/organization/queries/getOrganizations.ts
Шаг 2: Написал Astro page /organizations/index.astro
Шаг 3: Попробовал pnpm build — упало: "Type 'Query' has no field 'getOrganizations'"
Шаг 4: ✗ НЕПРАВИЛЬНО: "frontend не соответствует api-gateway" → удалил query и page
```

### Правильный подход: backward-fill

```
Шаг 1: Написал frontend query (то же)
Шаг 2: Написал Astro page (то же)
Шаг 3: pnpm build упало: "no field 'getOrganizations'"
Шаг 4: ✓ ПРАВИЛЬНО:
  - Проверить: есть ли @Query getOrganizations в apps/backend/api-gateway/src/auth/organization/organization.resolver.ts?
  - Если нет → ДОБАВИТЬ Resolver, Model, и gRPC client registration
  - Если есть, но операция не появляется в schema.gql → запустить pnpm --filter api-gateway build
  - Если schema.gql содержит, но __generated__/ не содержит → запустить pnpm --filter @kvads/gql generate
  - Если всё сгенерировано, но 500 в runtime → проверить gRPC client registration в api-gateway
```

### Правило

> **Если frontend query/страница ссылается на GraphQL операцию, которая не работает end-to-end — проблема В НИЖНИХ СЛОЯХ, не в верхних.** Дозаполняй Resolver/gRPC/proto/module registration, а не удаляй уже написанное.

### Чеклист перед удалением frontend-артефакта

Прежде чем удалить query, page, или компонент frontend, ответь на ВСЕ пункты:

- [ ] Resolver с этой операцией существует в `apps/backend/api-gateway/src/{module}/{entity}/*.resolver.ts`?
- [ ] Resolver зарегистрирован в Module (`@Module({ providers: [...Resolvers] })` или `GraphQLModule.forRoot({ include: [...] })`)?
- [ ] gRPC client зарегистрирован (если Resolver вызывает gRPC)?
- [ ] `pnpm --filter api-gateway build` отрабатывает без ошибок?
- [ ] `schema.gql` содержит операцию (`grep "operationName" apps/backend/api-gateway/src/schema.gql`)?
- [ ] `pnpm --filter @kvads/gql generate` отрабатывает без ошибок?
- [ ] `__generated__/graphql.ts` содержит типы для операции?

**Если хоть один пункт не выполнен — не удаляй frontend, дозаполни backend.**

---

## Слой 5: API Gateway

### Resolver
**Файл:** `apps/backend/api-gateway/src/cms/publication/publication.resolver.ts`

```typescript
@Resolver(() => PublicationModel)
export class PublicationResolver {
  private readonly logger = getLogger('PublicationResolver');

  constructor(
    private readonly planService: PlanService,
    private readonly publicationService: PublicationService,
    private readonly contentService: ContentService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation(() => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async createPublication(
    @Args('createPublicationData') input: CreatePublicationInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    this.logger.log('createPublicationData', { ...input, account });
    try {
      const { success } = await this.publicationService.createPublication(input);
      if (success) {
        const { id } = success;
        const publication = await this.publicationService.getPublicationById({ id });
        return { ...publication.success };
      }
    } catch (error) {
      this.logger.error('error in createPublication', error);
      throw new GraphQLError('error in createPublication');
    }
  }

  @Query(() => PublicationModel)
  @UseGuards(GqlAuthGuard)
  async getPublicationById(@Args('id', { type: () => ID }) id: string) {
    const { success } = await this.publicationService.getPublicationById({ id });
    return success;
  }

  @ResolveField(() => PlanModel)
  async plan(@Parent() publication: PublicationModel) {
    const { id } = publication.plan;
    if (id) {
      const { success } = await this.planService.getPlanById({ id });
      if (success) return { ...success };
    }
  }
}
```

### API Service (gRPC client)
**Файл:** `apps/backend/api-gateway/src/cms/publication/publication.service.ts`

```typescript
@Injectable()
export class PublicationService implements OnModuleInit {
  private publicationGRPCService: PublicationServiceClient;
  private readonly logger = getLogger('PublicationService');
  constructor(
    @Inject(PUBLICATION_SERVICE_NAME) private publicationClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.publicationGRPCService = this.publicationClient.getService<PublicationServiceClient>(
      PUBLICATION_SERVICE_NAME,
    );
  }

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationResponseDto> {
    try {
      const response = this.publicationGRPCService.createPublication(request);
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      } else if (error) {
        throw getPublicationServiceError(error);
      }
    } catch (error) {
      throw getPublicationServiceError({ code: PublicationServiceErrorCode.UNRECOGNIZED });
    }
  }
}
```

### GraphQL Model
**Файл:** `apps/backend/api-gateway/src/cms/publication/models/publication.model.ts`

```typescript
@ObjectType()
export class PublicationModel implements Publication {
  @Field(() => ID)
  id: string;

  @Field(() => PlanModel)
  plan: PlanModel;

  @Field(() => String)
  status: PublicationStatus;

  @Field(() => String, { nullable: true })
  channelId: string;

  @Field(() => String, { nullable: true })
  postId: string;

  @Field(() => Date, { nullable: true })
  startDate?: Date | null;

  @Field(() => Date, { nullable: true })
  endDate?: Date | null;

  @Field(() => Number, { nullable: true })
  totalOrdersCount: number;

  @Field(() => [PublicationActionOrderModel], { nullable: true })
  orders: PublicationActionOrderModel[];
}

@InputType()
export class CreatePublicationInput implements CreatePublicationRequest {
  @Field(() => String)
  planId: string;

  @Field(() => String)
  contentId: string;

  @Field(() => String)
  channelId: string;

  @Field(() => String, { nullable: true })
  startDate?: string;

  @Field(() => String, { nullable: true })
  endDate?: string;
}
```

### REST Controller + DTO Convention

> Параллельно с GraphQL API Gateway отдаёт REST endpoints. Каждый REST endpoint соответствует GraphQL resolver методу (1:1 mapping).

**Расположение:** `apps/backend/api-gateway/src/<module>/dto/<methodName>.dto.ts` + `<module>/<module>.controller.ts`

**DTO файл** (camelCase, один файл на метод):

```typescript
// apps/backend/api-gateway/src/cms/publication/dto/createPublication.dto.ts
import { IsEnum, IsInt, IsOptional, IsString, IsUUID, Length, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  CreatePublicationRequest,
  CreatePublicationResponse,
  CreatePublicationSuccessResponse,
  CreatePublicationErrorResponse,
  PublicationErrorCode,
} from '@proto/cms/publication.pb';

export class CreatePublicationRequestDto implements CreatePublicationRequest {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the channel this publication belongs to',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  channelId: string;

  @IsUUID()
  @ApiProperty({
    description: 'UUID of the plan associated with the publication',
    example: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
  })
  planId: string;

  @IsString()
  @ApiProperty({
    description: 'Human-readable publication title',
    example: 'Weekly Newsletter #42',
  })
  title: string;

  @IsString()
  @ApiProperty({
    description: 'Markdown/HTML body of the publication',
    example: '## Hello\n\nThis week we shipped...',
  })
  content: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'ISO 8601 timestamp when the publication should go live (omit to publish immediately)',
    example: '2026-06-12T10:00:00Z',
    required: false,
  })
  scheduledAt?: string;
}

export class CreatePublicationSuccessResponseDto implements CreatePublicationSuccessResponse {
  @IsUUID()
  @ApiProperty({
    description: 'UUID of the newly created publication',
    example: '8b3f4e2a-1c5d-4f8b-9a7e-2d6c8b0a3f1e',
  })
  id: string;
}

export class CreatePublicationErrorResponseDto implements CreatePublicationErrorResponse {
  @IsEnum(PublicationErrorCode)
  @ApiProperty({
    description: 'Machine-readable error code from the publication service',
    example: PublicationErrorCode.NOT_FOUND,
    enum: PublicationErrorCode,
  })
  code: PublicationErrorCode;

  @IsString()
  @ApiProperty({
    description: 'Human-readable error description',
    example: 'Channel not found or access denied',
  })
  message: string;
}

export class CreatePublicationResponseDto implements CreatePublicationResponse {
  @ApiProperty({
    description: 'Successful response (present when creation succeeded)',
    required: false,
    type: CreatePublicationSuccessResponseDto,
  })
  success?: CreatePublicationSuccessResponseDto;

  @ApiProperty({
    description: 'Error response (present when creation failed)',
    required: false,
    type: CreatePublicationErrorResponseDto,
  })
  error?: CreatePublicationErrorResponseDto;
}
```

**`dto/index.ts`** — реэкспорт всех DTO из модуля:

```typescript
// apps/backend/api-gateway/src/cms/publication/dto/index.ts
export * from './createPublication.dto';
export * from './updatePublicationById.dto';
export * from './deletePublicationById.dto';
// ... все методы
```

**REST Controller** — companion к resolver'у:

```typescript
// apps/backend/api-gateway/src/cms/publication/publication.controller.ts
import {
  Body, Controller, Delete, Get, Param, Patch, Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiCreatedResponse, ApiOkResponse,
  ApiOperation, ApiTags,
} from '@nestjs/swagger';
import { PublicationService } from './publication.service';
import {
  CreatePublicationRequestDto, CreatePublicationResponseDto,
  UpdatePublicationByIdRequestDto, UpdatePublicationByIdResponseDto,
  DeletePublicationByIdRequestDto, DeletePublicationByIdResponseDto,
} from './dto';

@ApiTags('publications')
@Controller('cms/publications')
export class PublicationController {
  constructor(private readonly publicationService: PublicationService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new publication in draft state', description: 'Creates a draft publication associated with a channel and plan.' })
  @ApiCreatedResponse({ description: 'Publication created successfully, returns its UUID', type: CreatePublicationResponseDto })
  @ApiBadRequestResponse({ description: 'Validation failed (invalid UUID, missing required field)' })
  async createPublication(@Body() dto: CreatePublicationRequestDto): Promise<CreatePublicationResponseDto> {
    return this.publicationService.createPublication(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Partially update a publication by its ID' })
  @ApiOkResponse({ description: 'Publication updated', type: UpdatePublicationByIdResponseDto })
  async updatePublicationById(
    @Param('id') id: string,
    @Body() dto: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    return this.publicationService.updatePublicationById({ ...dto, id });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Permanently delete a publication by its ID' })
  @ApiOkResponse({ description: 'Publication deleted', type: DeletePublicationByIdResponseDto })
  async deletePublicationById(@Body() dto: DeletePublicationByIdRequestDto): Promise<DeletePublicationByIdResponseDto> {
    return this.publicationService.deletePublicationById(dto);
  }
}
```

**Правила (ЗАПРЕЩЕНО нарушать):**

1. **Один DTO файл на один метод** — `dto/<methodName>.dto.ts` (camelCase, в нижнем регистре первая буква).
2. **Четыре класса на метод** — `RequestDto` + `SuccessResponseDto` + `ErrorResponseDto` + `ResponseDto` (с `success?` / `error?` discriminated union).
3. **`implements <ProtoType>`** — каждый DTO класс реализует соответствующий proto тип из `@proto/<service>/<module>.pb`. НИКОГДА не дублируй структуру.
4. **class-validator decorators ОБЯЗАТЕЛЬНЫ** на каждом поле: `@IsUUID()`, `@IsString()`, `@IsInt()`, `@IsBoolean()`, `@IsEnum()`, `@IsEmail()`, `@IsOptional()`, `@Length()`, `@Min()`, `@Max()`.
5. **Swagger `@ApiProperty` декораторы ВСЕГДА дескриптивные** — никаких пустых `@ApiProperty()`:
   - `description`: 1 предложение в бизнес-терминах ("UUID of the channel this publication belongs to")
   - `example`: реалистичное значение (UUID в правильном формате, ISO timestamp, enum value)
   - `required: true|false` — обязательно для optional полей
   - Для enums: `enum: EnumName` + `example: EnumName.VALUE`
   - Для массивов: `type: [ItemDto]` или `type: [String]`
6. **Method-level Swagger тоже дескриптивный**:
   - `@ApiOperation({ summary: '...', description: '...' })` — без пустых объектов
   - `@ApiOkResponse({ description: '...', type: <ResponseDto> })`
   - `@ApiCreatedResponse({ description: '...', type: <ResponseDto> })`
   - `@ApiBadRequestResponse({ description: '...' })` для POST/PATCH
7. **`@ApiTags('<resource>')`** — на классе контроллера (множественное число, lowercase, kebab-case для многословных).
8. **`@Controller('<plural-resource>')`** — путь в множественном числе, kebab-case, начинается с модуля (`cms/`, `telegram/`, `auth/`).
9. **DTO binding** — `@Body() dto: <RequestDto>` для POST/PATCH, `@Param('id') id: string` для path params, `@Query() params` для query.
10. **`dto/index.ts`** — обязательный barrel-файл, реэкспортирующий ВСЕ DTO модуля через `export * from './<methodName>.dto';`.
11. **Module registration** — добавить контроллер в `controllers: []` массиве `<module>.module.ts`.

**Полный пример модуля:** `apps/backend/api-gateway/src/cms/plan/` (reference implementation).

### REST Response Convention (Success vs Error)

**Почему REST отличается от gRPC?**

В gRPC нет HTTP status codes — у сообщения нет встроенного способа сигнализировать об успехе или ошибке. Поэтому proto-файлы используют `oneof response { SuccessResponse success = 1; ErrorResponse error = 2; }` — клиент **всегда** получает `Response` и проверяет, какое поле заполнено.

REST уже имеет HTTP status codes (2xx = успех, 4xx = ошибка клиента, 5xx = ошибка сервера). Копировать эту информацию в JSON body — избыточно. Клиент REST читает HTTP status, чтобы понять успех или ошибка, и парсит body соответственно.

**Конвенция REST response:**

| Ситуация | Что возвращает controller | HTTP status |
|---|---|---|
| Успех | `return successDto` (конкретный `SuccessResponseDto`) | 200 / 201 |
| Ошибка | `throw new HttpException(errorDto, statusCode)` | 400 / 404 / 409 / ... |

**`ResponseDto` (discriminated union) — только для Swagger документации.** В runtime body всегда конкретный тип, никогда — union.

**Пример controller:**

```typescript
// apps/backend/api-gateway/src/cms/publication/publication.controller.ts
@Post()
@ApiCreatedResponse({ description: 'Publication created', type: CreatePublicationResponseDto })
@ApiBadRequestResponse({ description: 'Validation failed', type: CreatePublicationErrorResponseDto })
@ApiConflictResponse({ description: 'Channel not found or access denied', type: CreatePublicationErrorResponseDto })
async createPublication(
  @Body() dto: CreatePublicationRequestDto,
): Promise<CreatePublicationSuccessResponseDto> {
  const { success, error } = await this.publicationService.createPublication(dto);
  if (success) {
    return success; // ← 201 + CreatePublicationSuccessResponseDto
  }
  throw new HttpException(error, HttpStatus.CONFLICT); // ← 409 + CreatePublicationErrorResponseDto body
}
```

**Обработка ошибок** — `error` объект это уже `CreatePublicationErrorResponseDto` (с полями `code` и `message`). `ValidationPipe` уже пробросил `BadRequestException`, если входные данные невалидны — controller не должен повторно проверять `@IsUUID()` и т.д.

**Swagger:** `@ApiResponse({ type: ResponseDto })` — показывает все возможные ответы (и success, и error) в документации. Это не значит, что runtime возвращает union.

**Правило 12:** REST response — success возвращается напрямую (`SuccessResponseDto` + 2xx), error выбрасывается как `HttpException(ErrorResponseDto, statusCode)`. `ResponseDto` union — только для Swagger docs (`@ApiResponse`), НЕ как runtime response body.

| | gRPC | REST | GraphQL |
|---|---|---|---|
| **Request** | proto message | `@Body() RequestDto` | `@Args() RequestDto` |
| **Success** | `oneof success` field | `return SuccessResponseDto` + 2xx | `return SuccessResponseDto` |
| **Error** | `oneof error` field | `throw HttpException(ErrorResponseDto, statusCode)` + 4xx | `throw GraphQLException(ErrorResponseDto)` |
| **Union** | `oneof` — обязателен (нет status codes) | `@ApiResponse()` — только для docs | `@ApiResponse()` — только для docs |

---

## Слой 6: GraphQL Client (libs/gql)

### Query
**Файл:** `libs/gql/src/api/cms/publication/queries/getPublicationById.ts`

```typescript
import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { QueryGetPublicationByIdArgs } from '../../../../__generated__/graphql';
import { client } from '../../../client';
import { FetchPolicy } from '@apollo/client/core';

const GET_PUBLICATION_BY_ID = gql(`
  query getPublicationById($id: ID!) {
    getPublicationById(id: $id) {
      id,
      content {
        id,
        versionId,
        raw
      },
      postId,
      plan {
        id,
        name,
        startDate,
        endDate
      },
      channel {
        id,
        username
      },
      status,
      startDate,
      endDate
      orders {
        id,
        count,
        completed,
        totalExecutionsCount
      }
    }
  }
`);

export const getPublicationById = async (
  variables: QueryGetPublicationByIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy }
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PUBLICATION_BY_ID,
      variables,
      context: {
        headers: { Authorization: `Bearer ${token}` }
      },
      fetchPolicy
    });
    if (error) {
      console.error('Error in getPublicationById', error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getPublicationById;
    }
  } catch (error) {
    console.error('Error in getPublicationById', error);
    throw new GraphQLError(error.message);
  }
};
```

### Mutation
**Файл:** `libs/gql/src/api/cms/publication/mutations/createPublication.ts`

```typescript
import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { MutationCreatePublicationArgs } from '../../../../__generated__/graphql';
import { client } from '../../../client';

const CREATE_PUBLICATION = gql(`
  mutation createPublication($createPublicationData: CreatePublicationInput!) {
    createPublication(createPublicationData: $createPublicationData) {
      id
    }
  }
`);

export const createPublication = async (
  variables: MutationCreatePublicationArgs,
  options: { token: string }
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PUBLICATION,
      variables,
      context: {
        headers: { Authorization: `Bearer ${token}` }
      }
    });
    if (data) {
      return data.createPublication;
    }
  } catch (error) {
    console.error('Error in createPublication', error);
    throw new GraphQLError(error.message);
  }
};
```

### Генерация
```bash
cd libs/gql/
pnpm generate
```

---

## Слой 7: Astro Frontend

### Page: Index
**Файл:** `apps/frontend/app/src/pages/cms/publications/index.astro`

```astro
---
import {
  getPublicationsByPlanId,
  getPlanById,
  getPlansByChannelId,
  getTelegramChannelsByAccount,
} from '@kvads/gql/src';
import Layout from '../../../layouts/Dashboard.astro';
import PublicationTable from '../../../components/cms/publications/PublicationTable.astro';

const token = Astro.cookies.get('gel-auth-token')?.value || '';
const fetchPolicy = 'network-only';

if (!token) {
  return Astro.redirect('/auth/signin');
}

const id = Astro.url.searchParams.get('planId') || '';
let publications, plan, plans = [], channels = [];

try {
  channels = await getTelegramChannelsByAccount({ token, fetchPolicy }) || [];
  channelId = channels.length > 0 ? channels[0].id : '';

  if (channelId) {
    plans = await getPlansByChannelId({ channelId }, { token, fetchPolicy });
  }

  if (id) {
    publications = await getPublicationsByPlanId(
      { planId: id },
      { token, fetchPolicy }
    ) || [];
  }
} catch (error) {
  console.error('error', error);
}
---

<Layout title="CMS plans">
  <form method="GET">
    <select name="planId" required class="select select-bordered">
      { plans?.map((plan) => (
        <option value={plan.id}>{ plan.name }</option>
      ))}
    </select>
    <button type="submit" class="btn btn-primary btn-outline">
      Select
    </button>
  </form>
  <PublicationTable planId={id} {publications} />
</Layout>
```

### Page: Create
**Файл:** `apps/frontend/app/src/pages/cms/publications/create.astro`

```astro
---
import { createContent, createPublication, getPlanById } from '@kvads/gql/src';
import Dashboard from '../../../layouts/Dashboard.astro';
import PublicationForm from '../../../components/cms/publications/PublicationForm.astro';

const token = Astro.cookies.get('gel-auth-token')?.value || '';
const fetchPolicy = 'network-only';

if (!token) {
  return Astro.redirect('/auth/signin');
}

const id = Astro.url.searchParams.get('planId') || '';
let plan: Awaited<ReturnType<typeof getPlanById>>;

if (Astro.request.method === "POST") {
  const data = await Astro.request.formData();
  const message = data.get("text") as string;
  const startDate = data.get("startDate") as string;
  const endDate = data.get("endDate") as string;

  const raw = JSON.stringify({
    message,
    files: [],
  });

  const contentResponse = await createContent({ createContentData: { raw, versionId: '1' } }, { token });
  const response = await createPublication({
    createPublicationData: { planId: id, contentId: contentResponse?.id, channelId: plan?.channel?.id, startDate, endDate }
  }, { token });

  if (response?.id) {
    return Astro.redirect(`/cms/plans/${id}/publications/${response.id}`);
  }
}
---

<Dashboard title="Create Publication">
  <PublicationForm errors={{ raw: '', versionId: '' }} />
</Dashboard>
```

### Page: Update
**Файл:** `apps/frontend/app/src/pages/cms/publications/[id]/update.astro`

```astro
---
import {
  createContent,
  createPublication,
  updatePublicationById,
  getPublicationById,
  getPlanById
} from '@kvads/gql/src';
import Dashboard from '../../../../layouts/Dashboard.astro';
import PublicationForm from '../../../../components/cms/publications/PublicationForm.astro';

const token = Astro.cookies.get('gel-auth-token')?.value || '';

if (!token) {
  return Astro.redirect('/auth/signin');
}

const publicationId = Astro.params.id as string;
let publication = await getPublicationById({ id: publicationId }, { token, fetchPolicy: 'network-only' });

if (Astro.request.method === "POST") {
  const data = await Astro.request.formData();
  const message = data.get("text") as string;
  const startDate = data.get("startDate") as string;
  const endDate = data.get("endDate") as string;

  const raw = JSON.stringify({ message, files: [] });
  const contentResponse = await createContent({ createContentData: { raw, versionId: '1' } }, { token });

  await updatePublicationById({
    updatePublicationData: { id: publicationId, planId: publication?.plan?.id, contentId: contentResponse?.id, startDate, endDate }
  }, { token });
}
---

<Dashboard title="Update Publication">
  <PublicationForm {...publication!} errors={{ raw: '', versionId: '' }} />
</Dashboard>
```

### Shared Component
**Файл:** `apps/frontend/app/src/components/cms/publications/PublicationForm.astro`

```astro
---
import { getPublicationById } from '@kvads/gql/src';

type Publication = NonNullable<Awaited<ReturnType<typeof getPublicationById>>>
interface Props extends Publication {
  errors: { raw: string, versionId: string }
}

const { id, content, startDate, endDate } = Astro.props;
---

<form method="POST">
  <div class="card flex-shrink-0 w-full max-w-sm shadow-2xl bg-base-100">
    <div class="card-body">
      <div class="form-control">
        <label class="label">
          <span class="label-text">Start date</span>
        </label>
        <input class="input input-bordered" type="text" name="startDate" value={startDate}>
      </div>
      <div class="form-control">
        <label class="label">
          <span class="label-text">End date</span>
        </label>
        <input class="input input-bordered" type="text" name="endDate" value={endDate}>
      </div>
      <div class="form-control">
        <label class="label">
          <span class="label-text">Text</span>
        </label>
        <div id="editor"></div>
        <input class="input input-bordered" type="text" name="text" id="text-input" value={content?.raw}>
      </div>
      <button type="submit" class="btn btn-outline btn-primary mt-5">
        { id ? 'Update' : 'Create' }
      </button>
    </div>
  </div>
</form>
```

---

## Сценарии

### Сценарий 1: Добавить поле (например, `priority`)

**Шаг 1 — Gel Schema:**
```sql
# В dbschema/default.esdl, добавить в type Publication:
required priority: int32 {
  default := 0;
};
```

**Шаг 2 — EdgeQL:**
```edgeql
# В dbqueries/publication/updatePublicationById.edgeql добавить:
priority := <int32>$priority,
```

**Шаг 3 — Proto:**
```protobuf
# В libs/proto/src/source/proto/cms/publication.proto
message UpdatePublicationByIdRequest {
  // ... существующие поля
  optional int32 priority = 9;
}
```

**Шаг 4 — Service:**
```typescript
# В publication.service.ts добавить в метод обработку priority
```

**Шаг 5 — API Gateway:**
```typescript
# В publication.resolver.ts и models добавить поле priority
```

**Шаг 5.5 — Codegen (regenerate __generated__/):**
```bash
pnpm --filter api-gateway build      # генерирует schema.gql из decorators
pnpm --filter @kvads/gql generate    # генерирует __generated__/ из schema.gql
```

**Шаг 6 — GraphQL Client:**
```typescript
# В queries добавить priority в запрос
```

**Шаг 7 — Astro:**
```astro
# В PublicationForm.astro добавить input для priority
```

---

### Сценарий 2: Добавить метод (например, `archivePublication`)

**Шаг 1 — Gel Schema:**
```sql
# Добавить функцию или изменить статус
```

**Шаг 2 — EdgeQL:**
```edgeql
# dbqueries/publication/archivePublication.edgeql
with id := <uuid>$id
select Publication filter .id = id
set { status := PublicationStatus.Archived }
```

**Шаг 3 — Proto:**
```protobuf
rpc ArchivePublication (ArchivePublicationRequest) returns (ArchivePublicationResponse) {}
```

**Шаг 4 — Service:**
```typescript
# publication.service.ts
async archivePublication(request: ArchivePublicationRequest) { ... }
```

**Шаг 5 — API Gateway:**
```typescript
@Mutation(() => PublicationModel)
async archivePublication(@Args('id') id: string) { ... }
```

**Шаг 5.5 — Codegen (regenerate __generated__/):**
```bash
pnpm --filter api-gateway build      # генерирует schema.gql с новой archivePublication mutation
pnpm --filter @kvads/gql generate    # генерирует типы для MutationArchivePublicationArgs
```

**Шаг 6 — GraphQL Client:**
```typescript
export const archivePublication = async (variables, options) => { ... }
```

**Шаг 7 — Astro:**
```astro
<button onclick="archivePublication()">Archive</button>
```

---

### Сценарий 3: Добавить переключатель/boolean (например, `isPinned`)

**Шаг 1 — Gel Schema:**
```sql
# В type Publication:
required isPinned: bool {
  default := false;
};
```

**Шаг 2 — EdgeQL:**
```edgeql
# В createPublication.edgeql и updatePublicationById.edgeql:
isPinned := <bool>$isPinned,
```

**Шаг 3 — Proto:**
```protobuf
message CreatePublicationRequest {
  // ...
  optional bool isPinned = 8;
}
```

**Шаг 4-5 — Аналогично Сценарию 1**

**Шаг 5.5 — Codegen (regenerate __generated__/):**
```bash
pnpm --filter api-gateway build      # schema.gql обновится с isPinned полем
pnpm --filter @kvads/gql generate    # типы поля isPinned появятся в codegen
```

**Шаг 6-7 — Аналогично Сценарию 1**

---

### Сценарий 4: Добавить вычисляемое свойство (например, `activeOrdersCount`)

**Шаг 1 — Gel Schema:**
```sql
# В type Publication:
activeOrders := (( select .orders filter .status = PublicationActionOrderStatus.Active ));
activeOrdersCount := count(.activeOrders);
```

**Шаг 2 — EdgeQL:**
```edgeql
# Вычисляемые свойства доступны автоматически через select
select Publication { activeOrdersCount }
```

**Шаг 3 — Proto:**
```protobuf
# В GetPublicationByIdSuccessResponse:
optional int32 activeOrdersCount = 16;
```

**Шаг 4 — Service:**
```typescript
# publication.service.ts возвращает computed свойства
```

**Шаг 5 — API Gateway:**
```typescript
# В PublicationModel:
@Field(() => Number, { nullable: true })
activeOrdersCount: number;
```

**Шаг 5.5 — Codegen (regenerate __generated__/):**
```bash
pnpm --filter api-gateway build      # schema.gql обновится с activeOrdersCount
pnpm --filter @kvads/gql generate    # типы поля activeOrdersCount появятся в codegen
```

**Шаг 6 — GraphQL Client:**
```typescript
# В query добавить activeOrdersCount
```

**Шаг 7 — Astro:**
```astro
<p>Active Orders: {publication.activeOrdersCount}</p>
```

---

### Сценарий 5: Добавить новую доменную сущность (например, `Organization` для RBAC)

**Отличие от Сценариев 1-4**: здесь создаётся **новая** сущность, а не модифицируется существующая. Это покрывает 80% реальных фич. Цепочка — 16 шагов; пропуск любого = сломанный end-to-end.

**Перед началом**: убедись, что у тебя есть понимание `## Definition of Done` (см. начало документа). Он понадобится в самом конце.

#### Backend: auth-service (или целевой microservice)

**Шаг 1 — Gel Schema** (`apps/backend/auth-service/dbschema/default.esdl`):
```sql
type Organization extending base::Timestamp, base::Event {
  required name: str;
  required ownerId: uuid;
  description: str;
}
```

**Шаг 2 — EdgeQL Queries** (`apps/backend/auth-service/dbqueries/organization/`):
- `createOrganization.edgeql`
- `getOrganizationById.edgeql`
- `getOrganizationsByAccount.edgeql`  ← важно для /organizations list
- `updateOrganizationById.edgeql`
- `deleteOrganizationById.edgeql`

**Шаг 3 — DBProvider** (`apps/backend/auth-service/src/organization/provider/db.provider.ts`):
```typescript
@Injectable()
export class OrganizationDatabaseProvider {
  constructor(private readonly $gel: GelService) {}
  async createOrganization(request) { /* ... */ }
  async getOrganizationById(request) { /* ... */ }
  async getOrganizationsByAccount(request) { /* ... */ }
  async updateOrganizationById(request) { /* ... */ }
  async deleteOrganizationById(request) { /* ... */ }
}
```

**Шаг 4 — Service** (`apps/backend/auth-service/src/organization/organization.service.ts`):
- Бизнес-логика, validation, error handling

**Шаг 5 — Controller (gRPC interface)** (`apps/backend/auth-service/src/organization/organization.controller.ts`):
```typescript
@Controller()
@OrganizationServiceControllerMethods()
export class OrganizationController implements OrganizationServiceController {
  // implements 5 методов из proto
}
```

**Шаг 6 — Proto** (`libs/proto/src/source/proto/auth/organization.proto`) — **КРИТИЧЕСКИЙ ШАГ, часто пропускается**:
```protobuf
service OrganizationService {
  rpc CreateOrganization (CreateOrganizationRequest) returns (CreateOrganizationResponse) {}
  rpc GetOrganizationById (GetOrganizationByIdRequest) returns (GetOrganizationByIdResponse) {}
  rpc GetOrganizationsByAccount (GetOrganizationsByAccountRequest) returns (GetOrganizationsByAccountResponse) {}
  rpc UpdateOrganizationById (UpdateOrganizationByIdRequest) returns (UpdateOrganizationByIdResponse) {}
  rpc DeleteOrganizationById (DeleteOrganizationByIdRequest) returns (DeleteOrganizationByIdResponse) {}
}

message CreateOrganizationRequest {
  string name = 1;
  optional string description = 2;
}
// ... + Response messages + ErrorCode enum
```

**Шаг 7 — Generate proto**:
```bash
cd libs/proto/
pnpm generate:proto:auth    # КРИТИЧНО: без этого step 8 не скомпилируется
```

#### Backend: api-gateway

**Шаг 8 — gRPC client registration** (`apps/backend/api-gateway/src/auth/organization/organization.module.ts`):
```typescript
@Module({
  providers: [
    OrganizationResolver,
    OrganizationService,
    {
      provide: ORGANIZATION_SERVICE_NAME,    // импорт из @kvads/proto
      useFactory: (client: ClientGrpc) => client.getService(...),
      inject: ['AUTH_SERVICE'],
    },
  ],
})
export class OrganizationModule {}
```

**Шаг 9 — GraphQL Model** (`apps/backend/api-gateway/src/auth/organization/models/organization.model.ts`):
```typescript
@ObjectType()
export class OrganizationModel {
  @Field(() => ID) id: string;
  @Field(() => String) name: string;
  @Field(() => String, { nullable: true }) description?: string;
}

@InputType()
export class CreateOrganizationInput {
  @Field(() => String) name: string;
  @Field(() => String, { nullable: true }) description?: string;
}
```

**Шаг 10 — Resolver** (`apps/backend/api-gateway/src/auth/organization/organization.resolver.ts`):
```typescript
@Resolver(() => OrganizationModel)
export class OrganizationResolver {
  constructor(private readonly orgService: OrganizationService) {}

  @Query(() => [OrganizationModel])
  @UseGuards(GqlAuthGuard)
  async getOrganizations(@GqlUser() user) {
    return this.orgService.getOrganizationsByAccount({ accountId: user.account });
  }

  @Mutation(() => OrganizationModel)
  @UseGuards(GqlAuthGuard)
  async createOrganization(
    @Args('createOrganizationData') input: CreateOrganizationInput,
    @GqlUser() user,
  ) {
    return this.orgService.createOrganization({ ...input, ownerId: user.account });
  }

  // ... + getById, update, delete
}
```

**Шаг 11 — Module registration** (`apps/backend/api-gateway/src/app.module.ts`):
```typescript
GraphQLModule.forRoot<ApolloDriverConfig>({
  driver: ApolloDriver,
  include: [CmsModule, MediaModule, TelegramModule, PaymentModule, AuthModule, OrganizationModule],  // ← OrganizationModule
  autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
})
```

**Шаг 12 — Build** (генерирует `schema.gql`):
```bash
pnpm --filter api-gateway build
# Проверить: grep "getOrganizations\|createOrganization" apps/backend/api-gateway/src/schema.gql
# Если ничего не нашлось — вернуться к шагу 10/11
```

**Шаг 13 — Codegen** (генерирует `__generated__/`):
```bash
pnpm --filter @kvads/gql generate
# Проверить: ls libs/gql/src/__generated__/ → gql.ts, graphql.ts
# grep "GetOrganizations\|CreateOrganization" libs/gql/src/__generated__/graphql.ts
```

#### Frontend

**Шаг 14 — Frontend queries** (`libs/gql/src/api/auth/organization/`):
- `queries/getOrganizations.ts`
- `mutations/createOrganization.ts`
- `queries/getOrganizationById.ts`
- `mutations/updateOrganizationById.ts`
- `mutations/deleteOrganizationById.ts`

**Шаг 15 — Astro pages** (`apps/frontend/app/src/pages/auth/organization/`):
- `index.astro` — список (использует getOrganizations)
- `[id].astro` — детальная (использует getOrganizationById)
- `create.astro` — форма создания
- `[id]/update.astro` — форма редактирования

**Шаг 16 — End-to-end verification** (см. `## Definition of Done`):
- [ ] `curl http://localhost:3000/graphql` возвращает данные для `getOrganizations`
- [ ] Браузер открывает `/organizations`, видит таблицу, может создать организацию
- [ ] `git log` показывает все коммиты по шагам (или один общий squash)

**Частые ошибки** (90% случаев "70% completion"):
- **Пропуск шага 6-7** (proto + generate): Resolver не скомпилируется, gRPC client не зарегистрируется
- **Пропуск шага 8** (gRPC client registration): runtime 500 при вызове операции
- **Пропуск шага 11** (Module registration): schema.gql не содержит операции
- **Пропуск шага 12-13** (build + codegen): `__generated__/` устарел, frontend не компилируется
- **Пропуск шага 16** (verification): "файлы есть, но ничего не работает"

---

## Команды генерации

| Слой | Команда | Расположение | Когда запускать |
|------|---------|--------------|-----------------|
| **schema.gql** | `pnpm --filter api-gateway build` | `apps/backend/api-gateway/` | После изменения Resolver/Model decorators |
| EdgeQL | `pnpm generate:edgeql` | `apps/backend/cms-service/` | После изменения `*.edgeql` |
| Proto | `pnpm generate:proto:cms` | `libs/proto/` | После изменения `*.proto` |
| GraphQL Codegen | `pnpm --filter @kvads/gql generate` | `libs/gql/` | После `pnpm --filter api-gateway build` (нужен обновлённый `schema.gql`) |

**⚠️ GraphQL pipeline требует 2 последовательных команды**:
```bash
pnpm --filter api-gateway build    # 1. NestJS генерирует schema.gql из decorators
pnpm --filter @kvads/gql generate  # 2. graphql-codegen генерирует __generated__/ из schema.gql
```

---

## File Location Quick Reference Table

| Layer | Path Pattern |
|-------|--------------|
| Gel Schema | `apps/backend/{service}/dbschema/default.esdl` |
| EdgeQL Queries | `apps/backend/{service}/dbqueries/{entity}/*.edgeql` |
| Proto Files | `libs/proto/src/source/proto/{package}/*.proto` |
| Proto Generated | `@kvads/proto/dist/target/{package}/*/dto` |
| Service | `apps/backend/{service}/src/{entity}/{entity}.service.ts` |
| DBProvider | `apps/backend/{service}/src/{entity}/provider/db.provider.ts` |
| Controller | `apps/backend/{service}/src/{entity}/{entity}.controller.ts` |
| API Resolver | `apps/backend/api-gateway/src/{module}/{entity}/{entity}.resolver.ts` |
| API Service | `apps/backend/api-gateway/src/{module}/{entity}/{entity}.service.ts` |
| GraphQL Model | `apps/backend/api-gateway/src/{module}/{entity}/models/*.model.ts` |
| schema.gql | `apps/backend/api-gateway/src/schema.gql` |
| GraphQL Client | `libs/gql/src/api/{domain}/{entity}/queries|mutations/*.ts` |
| Generated GQL | `libs/gql/src/__generated__/gql.ts, graphql.ts` |
| Astro Pages | `apps/frontend/app/src/pages/cms/{entity}/index.astro` |
| Shared Components | `apps/frontend/app/src/components/cms/{entity}/*.astro` |
