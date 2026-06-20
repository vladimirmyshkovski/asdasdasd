# Архитектурные паттерны / Architecture Patterns

Документ описывает ключевые архитектурные паттерны, используемые в проекте. Каждый паттерн включает: формулировку проблемы, описание решения, пример кода из кодовой базы и рекомендации по применению.

---

## 1. Мономодульный репозиторий (Monorepo)

### Проблема

Управление зависимостями между множеством приложений и библиотек превращается в хаос. Каждый сервис тащит свою версию общих пакетов, совместный код дублируется, а CI/CD пайплайны усложняются при попытке шарить код между проектами.

### Решение

Единый репозиторий с `pnpm workspaces`. Все приложения, библиотеки и модули живут в одном пространстве, что позволяет шарить зависимости без копирования кода и гарантирует согласованность версий.

### Структура каталогов

```
/                           # корень монорепозитория
├── pnpm-workspace.yaml     # конфигурация workspaces
├── package.json           # корневой package.json с sharedDependencies
├── apps/
│   ├── backend/
│   │   ├── api-gateway/   # GraphQL шлюз (NestJS, порт 4000)
│   │   ├── cms-service/   # CMS сервис (NestJS + Gel, порт 4002)
│   │   ├── auth-service/  # Аутентификация (NestJS, порт 4001)
│   │   ├── telegram-service/  # Telegram бот/каналы (порты 4003)
│   │   ├── payment-service/   # Платежи (NestJS, порт 4004)
│   │   └── billing-service/   # Биллинг (NestJS, порт 4005)
│   └── frontend/
│       ├── app/           # Astro + React/Svelte
│       ├── publications/  # Astro публикации
│       └── site/          # Astro сайт
├── libs/
│   ├── proto/             # ts-proto generated gRPC клиенты
│   ├── gql/               # Apollo Client + codegen
│   └── content-parser/    # Парсер контента
└── modules/
    ├── gel-module/        # Gel client singleton
    ├── logger-module/      # Логирование
    ├── sentry-module/     # Sentry интеграция
    ├── novu-module/       # Уведомления Novu
    └── ... (11 общих модулей)
```

### Конфигурация workspaces

```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'libs/*'
  - 'modules/*'
```

### Корневой package.json

```json
{
  "name": "@kvads/workspace",
  "private": true,
  "scripts": {
    "build:sequential": "turbo run build --filter=!@kvads/e2e-tests",
    "lint": "turbo run lint",
    "generate": "turbo run generate"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.4.0"
  },
  "dependencies": {
    "@types/node": "^20.0.0"
  }
}
```

### Когда использовать

- Новые сервисы добавляются в `apps/` и сразу получают доступ к общим модулям через `pnpm --filter`
- Общий код выносится в `libs/` или `modules/` вместо копирования
- `pnpm --filter @kvads/cms-service build` запускает билд конкретного сервиса
- Полезно: когда несколько команд работают над связанными сервисами и нужен общий CI/CD

---

## 2. gRPC межсервисное взаимодействие

### Проблема

REST или HTTP webhook-и не обеспечивают строгую типизацию между сервисами. Схемы дрейфуют, протобафы генерируются отдельно в каждом сервисе, а отладка межсервисных вызовов превращается в гадание на кофейной гуще.

### Решение

Единое определение сервисов в `@kvads/proto` через `.proto` файлы. `ts-proto` генерирует TypeScript код один раз, все сервисы импортируют из одного пакета. gRPC обеспечивает бинарную сериализацию и строгую типизацию на уровне процедур.

### Структура proto

```
libs/proto/src/source/proto/
├── cms/
│   ├── publication.proto   # PublicationService определение
│   ├── content.proto
│   ├── plan.proto
│   └── order.proto
├── telegram/
│   ├── channel.proto      # TelegramChannelService
│   ├── post.proto
│   └── bot.proto
├── auth/
│   ├── account.proto
│   └── organization.proto
└── payment/
    ├── invoice.proto
    └── operation.proto
```

### Определение сервиса

```protobuf
// libs/proto/src/source/proto/cms/publication.proto
syntax = "proto3";
package cms;

service PublicationService {
  rpc CreatePublication (CreatePublicationRequest) returns (CreatePublicationResponse) {}
  rpc GetPublicationById (GetPublicationByIdRequest) returns (GetPublicationByIdResponse) {}
  rpc PublishPublicationById(PublishPublicationByIdRequest) returns (PublishPublicationByIdResponse) {}
  rpc DeletePublicationById(DeletePublicationByIdRequest) returns (DeletePublicationByIdResponse) {}
}

enum PublicationServiceErrorCode {
  PUBLICATION_DOES_NOT_EXIST = 0;
  PUBLICATION_IS_ALREADY_PUBLISHED = 9;
  PUBLICATION_NOT_HAS_CONTENT = 10;
  PASSED_OLD_CONTENT = 12;
}

message CreatePublicationRequest {
  string planId = 1;
  optional string contentId = 2;
  optional string channelId = 3;
  optional string postId = 4;
  optional string startDate = 5;
  optional string endDate = 6;
  optional string status = 7;
}

message CreatePublicationResponse {
  oneof response {
    CreatePublicationSuccessResponse success = 1;
    CreatePublicationErrorResponse error = 2;
  }
}
```

### Генерация кода

```bash
# libs/proto/package.json
{
  "scripts": {
    "generate:proto:cms": "ts-proto --plugin=./node_modules/.bin/ts-proto-gen-js \
      --ts_proto_out=./src/target/cms \
      --proto_path=./src/source/proto/cms \
      ./src/source/proto/cms/*.proto",
    "generate:proto:telegram": "ts-proto ...",
    "generate": "pnpm generate:proto:cms && pnpm generate:proto:telegram"
  }
}
```

### Потребление gRPC клиента в NestJS

```typescript
// apps/backend/cms-service/src/publication/provider/grpc.app.provider.ts
import { ClientGrpc } from '@nestjs/microservices';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
} from '@kvads/proto/dist/target/telegram/app.pb';
import {
  CreateTelegramPostRequest,
  CreateTelegramPostResponse,
  TELEGRAM_POST_SERVICE_NAME,
  TelegramPostServiceController,
} from '@kvads/proto/dist/target/telegram/post.pb';
import { parseGRPCResponse } from '../../common/helpers';

@Injectable()
export class TelegramPostGrpcServiseProvider implements OnModuleInit {
  private telegramPostGRPCService: TelegramPostServiceController;

  constructor(
    @Inject(TELEGRAM_POST_SERVICE_NAME) private telegramPostClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.telegramPostGRPCService =
      this.telegramPostClient.getService<TelegramPostServiceController>(
        TELEGRAM_POST_SERVICE_NAME,
      );
  }

  public async createPost(
    request: CreateTelegramPostRequest,
  ): Promise<CreateTelegramPostResponse> {
    return parseGRPCResponse(
      await this.telegramPostGRPCService.createTelegramPost(request),
    );
  }
}
```

### gRPC коммуникация в диаграмме

```
┌─────────────┐      gRPC (4002)      ┌─────────────┐
│  API GW     │ ──────────────────►  │  CMS        │
│  (GraphQL)  │                      │  Service    │
└─────────────┘                      └─────────────┘
       │                                     │
       │ gRPC (4003)                         │ EdgeQL
       ▼                                     ▼
┌─────────────┐                      ┌─────────────┐
│  Telegram   │                      │    Gel      │
│  Service    │                      │  (Edgedb)   │
└─────────────┘                      └─────────────┘
```

### Когда использовать

- Взаимодействие между бэкенд сервисами (api-gateway → cms-service → telegram-service)
- Когда нужна строгая типизация на границе между сервисами
- Проект использует NestJS и `@nestjs/microservices` с gRPC транспортом
- Не использовать: для внешних клиентов (публичный API) — для них GraphQL

---

## 3. GraphQL API Gateway

### Проблема

Разные клиенты (веб, мобильные, третьи стороны) требуют разные форматы данных. REST endpoint для каждого варианта приводит к дублированию логики и несогласованности. Фронтенд запрашивает лишние данные, бэкенд отдает все и тратит ресурсы.

### Решение

Единая точка входа — `api-gateway` с GraphQL. Клиенты запрашивают ровно те данные, которые им нужны, через GraphQL запросы. Резолверы транслируют запросы в gRPC вызовы к микросервисам и склеивают результат.

### Структура API Gateway

```
apps/backend/api-gateway/src/
├── main.ts                      # точка входа NestJS
├── app.module.ts                # корневой модуль
├── schema.gql                  # автогенерированная схема
├── cms/
│   ├── publication/
│   │   ├── publication.resolver.ts   # GraphQL резолвер
│   │   ├── publication.service.ts     # gRPC клиент
│   │   └── models/                   # GraphQL модели
│   ├── plan/
│   └── content/
├── telegram/
│   ├── channel/
│   └── bot/
└── auth/
    └── ...
```

### GraphQL резолвер

```typescript
// apps/backend/api-gateway/src/cms/publication/publication.resolver.ts
import { UseGuards } from '@nestjs/common';
import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { GqlAuthGuard, GqlUser } from '../../auth';
import { PlanService } from '../plan';
import { PublicationService } from './publication.service';
import { getLogger } from '@kvads/common-module';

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

  @Query(() => [PublicationModel])
  @UseGuards(GqlAuthGuard)
  async getPublicationsByPlanId(
    @Args('planId', { type: () => String }) planId: string,
    @Args('offset', { type: () => Number, nullable: true }) offset?: number,
    @Args('limit', { type: () => Number, nullable: true }) limit?: number,
  ) {
    const { success } = await this.publicationService.getPublicationsByPlanId({
      planId,
      offset,
      limit,
    });
    return success?.publications || [];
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

### GraphQL схема (автогенерированная)

```graphql
# apps/backend/api-gateway/src/schema.gql (автогенерировано)
type PublicationModel {
  id: String!
  content: ContentModel
  postId: String
  channelId: String
  plan: PlanModel!
  status: String!
  startDate: DateTime
  endDate: DateTime
  orders: [PublicationActionOrderModel]
}

input CreatePublicationInput {
  planId: String!
  contentId: String
  channelId: String
  postId: String
  startDate: String
  endDate: String
  status: String
}

type Query {
  getPublicationById(id: ID!): PublicationModel
  getPublicationsByPlanId(planId: String!, offset: Float, limit: Float): [PublicationModel!]!
}

type Mutation {
  createPublication(createPublicationData: CreatePublicationInput!): PublicationModel!
  updatePublicationById(updatePublicationData: UpdatePublicationInput!): PublicationModel!
  deletePublicationById(id: ID!): DeletePublicationOutput!
}
```

### GraphQL клиент во фронтенде

```typescript
// libs/gql/src/api/cms/publication/queries/getPublicationsByPlanId.ts
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const GET_PUBLICATIONS_BY_PLAN_ID = gql(`
  query getPublicationsByPlanId($planId: String!, $offset: Float, $limit: Float) {
    getPublicationsByPlanId(planId: $planId, offset: $offset, limit: $limit) {
      id
      content { id }
      postId
      plan { id, name, startDate, endDate }
      channel { id, username }
      status
      startDate
      endDate
    }
  }
`);

export const getPublicationsByPlanId = async (
  variables: QueryGetPublicationsByPlanIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy }
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PUBLICATIONS_BY_PLAN_ID,
      variables,
      context: {
        headers: { Authorization: `Bearer ${token}` },
      },
      fetchPolicy,
    });
    if (error) {
      console.error("Error in getPublicationsByPlan", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getPublicationsByPlanId;
    }
  } catch (error) {
    console.error("Error in getPublicationsByPlan", error);
    throw new GraphQLError(message);
  }
};
```

### Поток аутентификации

```typescript
// Авторизационный токен передается через GqlUser декоратор
@UseGuards(GqlAuthGuard)
async createPublication(
  @Args('createPublicationData') input: CreatePublicationInput,
  @GqlUser() user: { token: string; account: string },
) {
  const { token, account } = user;
  // Токен пробрасывается в Gel через globals
  return await getPublicationById(
    this.$gel.client.withGlobals({
      'ext::auth::client_token': token,
    }),
    request,
  );
}
```

### Когда использовать

- Публичный API для фронтенда (Astro страницы запрашивают данные через Apollo Client)
- Когда клиентам нужна гибкость в выборе запрашиваемых полей
- Сложные агрегации данных из нескольких микросервисов
- Не использовать: для высокопроизводительных внутренних сервисных вызовов (gRPC быстрее)

---

## 4. Schema-First база данных (EdgeDB/Gel)

### Проблема

Обычные ORM подходы к определению схемы БД порождают дублирование: схема в миграциях, схема в коде, схема в типах TypeScript. Изменения в одном месте не синхронизируются с другими, и рефакторинг становится опасным.

### Решение

Схема определяется в `.esdl` файлах EdgeDB. `@gel/generate` производит TypeScript интерфейсы и EdgeQL запросы автоматически. Один источник истины — схема БД, всё остальное генерируется.

### Структура Gel проекта

```
apps/backend/cms-service/
├── dbschema/
│   ├── default.esdl        # схема базы данных
│   └── migrations/         # миграции EdgeDB
├── dbqueries/
│   ├── publication/
│   │   ├── createPublication.edgeql    # атомарный запрос
│   │   ├── getPublicationById.edgeql
│   │   └── updatePublicationById.edgeql
│   ├── plan/
│   └── content/
└── src/
    ├── publication/
    │   └── provider/
    │       └── db.provider.ts  # биндинги к сгенерированным функциям
    └── ...
```

### Определение схемы

```sql
-- apps/backend/cms-service/dbschema/default.esdl
module default {
  scalar type PublicationStatus extending enum<
    Archived,
    Created,
    Planned,
    Published
  >;

  type Publication extending base::Timestamp, base::Event, base::SoftDeleteble {
    required channelId: uuid;
    required postId: uuid;
    required content: Content;
    required plan: Plan;
    required status: PublicationStatus {
      default := PublicationStatus.Created;
    }
    multi jobs := .<publication[is PublicationJob];
    multi orders := .<publication[is PublicationActionOrder];

    # Вычисляемые свойства
    archivedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Archived ));
    completedOrders := (( select .orders filter .status = PublicationActionOrderStatus.Completed ));

    totalOrdersCount := count(.orders);
    completedOrdersCount := count(.completedOrders);
  }

  type Content extending base::Timestamp, base::SoftDeleteble {
    required versionId: str { default := '1' };
    required raw: json;
    prev: uuid;
    next: uuid;
  }

  type Plan extending base::Timestamp, base::Event, base::SoftDeleteble {
    required channelId: uuid;
    required name: str;
    multi publications := .<plan[is Publication];
  }
}
```

### EdgeQL запросы (атомарные операции)

```edgeql
-- apps/backend/cms-service/dbqueries/publication/createPublication.edgeql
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

### Генерация и использование

```bash
# Генерация из cms-service/
pnpm generate:edgeql
# Создает:
# - src/edgeql/queries/ (TypeScript функции)
# - src/interfaces/ (TypeScript интерфейсы)
```

```typescript
// apps/backend/cms-service/src/publication/provider/db.provider.ts
import {
  createPublication,
  getPublicationById,
  getPublicationsByPlanId,
} from '@edgeql/queries';
import { GelService } from '@kvads/gel-module';

@Injectable()
export class PublicationDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createPublication(
    request: CreatePublicationInputDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, channelId, startDate, endDate, postId, status } =
      request;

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
  ) {
    return await getPublicationById(
      this.$gel.client.withGlobals({
        'ext::auth::client_token': auth?.token,
      }),
      request,
    );
  }
}
```

### Вычисляемые свойства (computed properties)

```sql
# PublicationActionOrder содержит computed свойства
completed := .count <= count(.executions);
totalExecutionsCount := count(.executions);
archivedExecutionsCount := count(.archivedExecutions);
```

### Когда использовать

- Все операции с данными в cms-service, billing-service, auth-service
- Когда важна строгая типизация на уровне схемы БД
- Когда нужны computed properties и complex queries на уровне БД
- Не использовать: для высокочастотных простых key-value операций (Redis эффективнее)

---

## 5. Event-Driven архитектура (очереди и события)

### Проблема

Синхронные вызовы между сервисами создают жёсткие зависимости. Если telegram-service недоступен, cms-service падает при попытке опубликовать пост. Нет возможности отложить выполнение или重试 при ошибках.

### Решение

Асинхронная обработка через Bull (Redis-backed очереди). Публикация поста кладётся в очередь, обработчик выполняется независимо. @nestjs/schedule обеспечивает cron-like задачи. Telegram-service дополнительно использует Kafka и MQTT для событий реального времени.

### Очереди в проекте

| Очередь | Сервис | Назначение |
|---------|--------|------------|
| Bull (Redis) | cms-service | Отложенная публикация, scheduling |
| Bull (Redis) | telegram-service | Обработка входящих сообщений |
| Bull (Redis) | payment-service | Обработка webhook-ов |
| Kafka | telegram-service | Event streaming |
| MQTT | telegram-service | Real-time messaging |
| NATS | telegram-service | Pub/sub |

### Настройка Bull

```typescript
// apps/backend/telegram-service/src/app.module.ts
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),
    // ... другие модули
  ],
})
export class AppModule {}
```

### Продюсер (добавление задачи в очередь)

```typescript
// apps/backend/cms-service/src/publication/publication.service.ts
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class PublicationService {
  constructor(
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    // ...
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { startDate, endDate } = request;
    const { id } = await this.publicationDatabaseProvider.createPublication(request);

    if (startDate) {
      const callback = async () => {
        await this.publishPublicationById({ id });
      };
      const date = new Date(startDate);
      this.addPublicationTask({ id, callback, date });

      const now = new Date();
      const delay = date.getTime() - now.getTime();
      await this.publicationQueue.add('publish', { id }, { delay });
    }

    if (!startDate && !endDate) {
      await this.publishPublicationById({ id });
    }
    return { id };
  }

  async createPublishTask(input: { id: string }): Promise<PublishPublicationByIdResponse> {
    const { id } = input;
    const job = await this.publicationQueue.add(
      'publish',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 3,
      },
    );
    // ...
  }

  async createUpdateTask(input: { id: string }): Promise<void> {
    const { id } = input;
    await this.publicationQueue.add(
      'update',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 2,
      },
    );
  }
}
```

### Консьюмер (обработчик задач)

```typescript
// apps/backend/cms-service/src/publication/consumer/publication.consumer.ts
import {
  Processor,
  Process,
  OnQueueActive,
  OnQueueWaiting,
  OnQueueError,
  OnQueueCompleted,
  OnQueueFailed,
} from '@nestjs/bull';
import type { Job } from 'bull';
import { PublicationService } from '../publication.service';

@Processor('cms:publication')
export class PublicationConsumer {
  constructor(private publicationService: PublicationService) {}

  @OnQueueCompleted()
  onCompleted(job: Job) {
    console.log(`Completed job ${job.id} of type ${job.name}`);
  }

  @OnQueueActive()
  onActive(job: Job) {
    console.log(`Processing job ${job.id} of type ${job.name}`);
  }

  @OnQueueWaiting()
  onWaiting(job: Job) {
    console.log(`Waiting job ${job.id} of type ${job.name}`);
  }

  @OnQueueFailed()
  onFailed(job: Job, error: Error) {
    console.error(`Error job ${job.id} of type ${job.name}: ${error}`);
  }

  @OnQueueError()
  onError(error: Error) {
    console.error(`Error in job queue: ${error}`);
  }

  @Process('publish')
  async publish(job: Job<{ id: string }>) {
    const data = await this.publicationService.publishPublicationById(job.data);
    return { ...data };
  }

  @Process('update')
  async update(job: Job<{ id: string }>) {
    return { ...job };
  }

  @Process('unpublish')
  async unpublish(job: Job<{ id: string }>) {
    return { ...job };
  }
}
```

### Регистрация консьюмера в модуле

```typescript
// apps/backend/cms-service/src/publication/publication.module.ts
import { BullModule } from '@nestjs/bull';
import { PublicationConsumer } from './consumer/publication.consumer';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'cms:publication',
    }),
  ],
  providers: [
    PublicationService,
    PublicationDatabaseProvider,
    PublicationConsumer,   // подключаем консьюмер
  ],
  exports: ['PUBLICATION_SERVICE'],
})
export class PublicationModule {}
```

### Схема продьюсер-консьюмер

```
┌──────────────────────────────────────────────────────────────┐
│                     CMS SERVICE                               │
│  ┌──────────────┐                                           │
│  │  createPub   │  ──►  publicationQueue  ──►  [publish]    │
│  │  (mutation)  │         (Bull/Redis)         job          │
│  └──────────────┘                                           │
└──────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────┐
│  PUBLICATION CONSUMER                                        │
│  @Process('publish')  ──►  publishPublicationById()         │
│        │                                                   │
│        ▼                                                   │
│  telegramChannelGrcpServiseProvider.publishPost()           │
│        │                                                   │
│        ▼                                                   │
│  updatePublicationById(status: 'Published')                 │
└──────────────────────────────────────────────────────────────┘
```

### Когда использовать

- Отложенная публикация (publish с delay по расписанию)
- Retry при временных сбоях (Bull автоматически перезапускает failed jobs)
- Разгрузка горячих эндпоинтов (heavy операции уходят в очередь)
- Real-time события в telegram-service (Kafka, MQTT)
- Не использовать: для критических операций, требующих синхронного ответа (payment confirmation)

---

## 6. Связность паттернов (How it all fits together)

### Полный поток запроса

```
Пользователь (Browser)
    │
    ▼
Astro Page (index.astro)
    │ GraphQL query
    ▼
API Gateway (GraphQL resolver)
    │ gRPC
    ▼
CMS Service (PublicationService)
    │ EdgeQL
    ▼
Gel Database (EdgeDB)
```

### Поток создания публикации

```
1. Фронтенд: createPublication mutation
       │
       ▼
2. API Gateway: PublicationResolver.createPublication()
       │ gRPC: CreatePublicationRequest
       ▼
3. CMS Service: PublicationService.createPublication()
       │
       ├─► Bull Queue: 'publish' job (если startDate указан)
       │
       └─► DB: createPublication() (EdgeQL)
              │
              ▼
           Gel: Publication created
```

### Поток обработки отложенной публикации

```
4. Bull Consumer: @Process('publish')
       │
       ▼
5. PublicationConsumer.publish()
       │
       ▼
6. PublicationService.publishPublicationById()
       │ gRPC: PublishPostRequest
       ▼
7. TelegramChannelService (telegram-service)
       │ HTTP/Telegram API
       ▼
8. Telegram API: пост отправлен
       │
       ▼
9. CMS Service: updatePublicationById(status: 'Published')
```

### Поток типов (Type Safety Flow)

```
EdgeDB Schema (default.esdl)
       │
       ▼ @gel/generate
TypeScript Interfaces (cms.interfaces.ts)
       │
       ▼
Proto Definition (publication.proto)
       │
       ▼ ts-proto
gRPC Client (publication.pb.ts)
       │
       ▼
PublicationService (cms-service)
       │
       ▼ gRPC
PublicationResolver (api-gateway)
       │
       ▼ GraphQL
schema.gql (auto-generated)
       │
       ▼ graphql-codegen
Apollo Client Types (graphql.ts)
       │
       ▼
Astro Page (index.astro)
```

---

## 7. Справочник файлов

| Паттерн | Файл | Назначение |
|---------|------|------------|
| **Monorepo** | `pnpm-workspace.yaml` | Конфигурация workspaces |
| | `package.json` (root) | Shared dependencies |
| **gRPC** | `libs/proto/src/source/proto/cms/publication.proto` | Proto определение |
| | `libs/proto/src/target/cms/publication/*.pb.ts` | Сгенерированный код |
| | `apps/backend/cms-service/src/publication/provider/grpc.*.provider.ts` | gRPC клиент |
| **GraphQL** | `apps/backend/api-gateway/src/cms/publication/publication.resolver.ts` | Резолвер |
| | `apps/backend/api-gateway/src/schema.gql` | Автогенерированная схема |
| | `libs/gql/src/api/cms/publication/queries/*.ts` | Apollo клиент |
| **EdgeDB** | `apps/backend/cms-service/dbschema/default.esdl` | Схема БД |
| | `apps/backend/cms-service/dbqueries/publication/*.edgeql` | EdgeQL запросы |
| | `apps/backend/cms-service/src/publication/provider/db.provider.ts` | Провайдер БД |
| **Event-Driven** | `apps/backend/cms-service/src/publication/publication.service.ts` | Продьюсер |
| | `apps/backend/cms-service/src/publication/consumer/publication.consumer.ts` | Консьюмер |
| | `apps/backend/telegram-service/src/app.module.ts` | BullModule конфигурация |
