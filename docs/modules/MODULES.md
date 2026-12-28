# Shared NestJS Modules

> Shared модули, используемые backend сервисами. Каждый модуль — это
> `@Module()`-декоратор + провайдер клиента к внешнему сервису, импортируемый
> в сервисах через `@kvads/<name>-module`. Сборка: `pnpm --filter
> @kvads/<name>-module build` → `dist/`. Самый подробный reference-pattern — в
> [`docs/libs/COMMON.md`](../libs/COMMON.md).

---

## Full List

| # | Module | Package | Description |
|---|--------|---------|-------------|
| 1 | Common | `@kvads/common-module` | Decorators, gRPC client options, gRPC response helpers |
| 2 | EdgeDB | `@kvads/edgedb-module` | *Placeholder* directory, see section below — **do not import** |
| 3 | Gel | `@kvads/gel-module` | Gel/EdgeDB database client (ORM `gel` v2.2+) |
| 4 | Logger | `@kvads/logger-module` | Winston + Elasticsearch/Logstash + Sentry transports |
| 5 | MinIO Client | `@kvads/minio-client-module` | MinIO/S3 объектное хранилище (через `nestjs-minio-client`) |
| 6 | Novu | `@kvads/novu-module` | Novu notification service (`@novu/node` v2.6.6) |
| 7 | Pexels | `@kvads/pexels-module` | Pexels API integration + Redis cache (через `cache-manager-redis-yet`) |
| 8 | PostHog | `@kvads/posthog-module` | PostHog analytics + performance interceptor (`posthog-node` v5.36.5) |
| 9 | Sentry | `@kvads/sentry-module` | Sentry error tracking (`@sentry/nestjs` + `@sentry/node` v10.56) |
| 10 | TgStat | `@kvads/tgstat-module` | Telegram statistics API (axios) |
| 11 | Yandex Kassa | `@kvads/yandex-kassa-module` | Yandex Kassa / YooKassa payments (axios) |

---

## Module Details

> Шаблон описания каждого модуля: **Purpose → API surface → Configuration → Usage example**.
> Заголовки — на русском, имена API, команды и код — на английском (in-line).

---

### 1. `@kvads/common-module`

#### Purpose / Назначение

Базовый shared-модуль для всех NestJS-микросервисов. Содержит три категории
экспортов: декораторы логирования, хелперы для нормализации gRPC-ответов и
пред-настроенные `ClientOptions` для gRPC-клиентов ко всем backend-сервисам.
Используется во всех микросервисах (`api-gateway`, `auth-service`, `cms-service`,
`telegram-service`, `payment-service`).

#### API surface / Состав API

- **Decorators (`lib/decorators/logger.decorator.ts`)** — `MethodLoggerDecorator`,
  `ClassLoggerDecorator`, `copyMetadata`, `Transform`, `MethodLoggerDecoratorOptions`,
  `ClassLoggerDecoratorOptions`. Метод-декоратор оборачивает async-функцию и логирует
  аргументы, результат, ошибки и время выполнения (ms). Класс-декоратор применяет
  `MethodLoggerDecorator` ко всем публичным методам класса, поддерживает опции
  `exclude`, `excludePrefix` и `deep` (обход prototype chain для наследования).
- **Helpers (`lib/helpers/index.ts`)** — `parseGRPCResponse<T>(response)` принимает
  `T | Promise<T> | Observable<T>` и всегда возвращает `Promise<T>` (Promise → passthrough,
  Observable → `firstValueFrom`, immediate value → `new Promise(...)`).
- **Options (`lib/options/client.options.ts`)** — 19 пред-настроенных
  `*_SERVICE_CLIENT_OPTIONS` (gRPC `Transport.GRPC`, `localhost:4001-4004`)
  для всех сервисов: `AUTH_*`, `ORGANIZATION_*`, `TEAM_*`, `MEMBER_*`,
  `CUSTOM_ROLE_*`, `INVITATION_*` (auth :4001), `PLAN_*`, `CONTENT_*`,
  `PUBLICATION_*`, `PUBLICATION_ACTION_ORDER_*` (cms :4002),
  `TELEGRAM_{AUTH,LEGACY_AUTH,APP,BOT,CHANNEL}_*` (telegram :4003),
  `PAYMENT_{EVM_INVOICE,PLAN,CURRENCY,AMOUNT,OPERATION}_*` (payment :4004).
- **Workspace deps:** `@kvads/proto` (генерируемые `*.pb.ts` имена сервисов/пакетов).

#### Configuration / Конфигурация

Никаких внешних переменных окружения. Модуль не имеет `forRoot()` /
`forRootAsync()` — все экспорты готовы к использованию. Зависит только от
`@nestjs/common`, `@nestjs/microservices`, `rxjs` и `@kvads/proto`. `protoPath`
вычисляется динамически: `join(__dirname, "../../node_modules/@kvads/proto/src/source/proto")`.

#### Usage example / Пример использования

```ts
import {
  ClassLoggerDecorator,
  MethodLoggerDecorator,
  parseGRPCResponse,
  PUBLICATION_SERVICE_CLIENT_OPTIONS,
} from '@kvads/common-module';
import { Inject, Injectable } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';

@Injectable()
@ClassLoggerDecorator({ exclude: ['privateMethod'], deep: true })
export class PublicationService {
  @MethodLoggerDecorator()
  async fetchOne(id: string) {
    // будет логировано: invoke args, result, errors, duration ms
    return this.client.findOne({ id }).toPromise();
  }

  constructor(
    @Inject(PUBLICATION_SERVICE_CLIENT_OPTIONS)
    private readonly client: ClientGrpc,
  ) {}

  async safe(id: string) {
    return parseGRPCResponse(this.client.findOne({ id }));
  }
}
```

---

### 2. `@kvads/edgedb-module` — *placeholder*

#### Purpose / Назначение

Каталог `modules/edgedb-module/` существует и подхватывается pnpm-workspace
(`modules/**/*`), но **не содержит `package.json` или исходного кода** — только
`node_modules/` (dev-зависимости NestJS CLI, typescript, jest, eslint).
Функциональность Gel-клиента полностью покрыта `@kvads/gel-module`.
Каталог зарезервирован для возможного будущего переименования/разделения.

#### API surface / Состав API

Нет экспортов. Нет `index.ts`, нет `lib/`. Module-stub без `@Module()`
-декоратора. Упоминается в `docs/PACKAGES.md` (line 168) и
`docs/ARCHITECTURE.md` (line 98, «Gel client singleton»).

#### Configuration / Конфигурация

Отсутствует. Не пытайтесь собирать (`nest build` упадёт из-за отсутствия
`tsconfig.json` / `nest-cli.json`) или импортировать в `package.json`
другого пакета — workspace-зависимость не резолвится.

#### Usage example / Пример использования

```ts
// ❌ НЕ ДЕЛАЙТЕ ТАК — модуль не существует:
// import { EdgeDbModule } from '@kvads/edgedb-module';

// ✅ Используйте @kvads/gel-module — он покрывает весь use-case:
import { GelModule } from '@kvads/gel-module';
import { createClient } from 'gel';

@Module({
  imports: [GelModule.register(createClient())],
})
export class CmsModule {}
```

> **Inherited wisdom:** если вы решаете задачу, требующую EdgeDB-клиента,
> импортируйте `@kvads/gel-module` напрямую. Каталог `edgedb-module` сохранён
> только как маркер pnpm-workspace и не должен расширяться без явного решения
> о разделении/слиянии с `gel-module`.

---

### 3. `@kvads/gel-module`

#### Purpose / Назначение

Обёртка над Gel/EdgeDB TypeScript client (`gel` v2.2+). Предоставляет singleton
`GelService` с полем `client: any` (прокинутый через `useValue` при
`register()`) и хуком `onModuleInit()`, который вызывает `client.ensureConnected()`.
Используется всеми микросервисами, которые работают с PostgreSQL-backed Gel
(`auth-service`, `cms-service`, `billing-service` и т.д.).

#### API surface / Состав API

- `GelModule.register(client: any): DynamicModule` — статический метод,
  возвращающий `@Module({ providers: [{ provide: "GEL_CLIENT", useValue: client }, GelService], exports: [GelService] })`.
- `GelService` — `@Injectable()`-класс, имплементирующий `OnModuleInit`.
  - `client: any` — декорировано `@Inject("GEL_CLIENT")`, содержит
    EdgeDB-клиент, прокинутый из `register()`.
  - `onModuleInit()` — async, дёргает `this.client.ensureConnected()`.
- **Зависимости:** `@nestjs/common` ^11.1.23, `gel` ^2.2.0, `glob` ^13.0.6,
  `package-json-from-dist` ^1.0.1, `reflect-metadata` ^0.1.14, `tslib` ^2.8.1.
- **Скрипты:** `pnpm generate:edgeql` (`npx @gel/generate edgeql-js --output-dir
  ./edgeql --target cjs --force-overwrite`).

#### Configuration / Конфигурация

Модуль не читает переменные окружения. Gel-клиент создаётся в consuming-сервисе
через `createClient()` (библиотека `gel`) и передаётся в `GelModule.register(client)`.
Типичные параметры `createClient()`: `host`, `port`, `branch`, `user`, `password`,
`secretKey`, `tlsSecurity`. Управление DSN выполняется на уровне consuming-сервиса,
а не модуля.

#### Usage example / Пример использования

```ts
import { createClient } from 'gel';
import { GelModule, GelService } from '@kvads/gel-module';
import { Module, OnModuleInit } from '@nestjs/common';
import { Inject } from '@nestjs/common';

@Module({
  imports: [GelModule.register(createClient())],
})
export class AuthModule {}

// Использование в сервисе:
@Injectable()
export class AccountService {
  constructor(@Inject(GelService) private readonly gel: GelService) {}

  async getAccount(id: string) {
    return this.gel.client.querySingle(
      `SELECT Account { id, email } FILTER .id = <uuid>$id`,
      { id },
    );
  }
}
```

> **Inherited wisdom:** `client: any` — намеренно. Полная типизация доступна
> после `pnpm generate:edgeql` (см. скрипт `generate:edgeql`), которая создаёт
> типизированные функции в `edgeql/`. Не пытайтесь типизировать `client`
> вручную — это лишняя работа, генерируемая модель всегда актуальна.

---

### 4. `@kvads/logger-module`

#### Purpose / Назначение

Winston-обёртка для NestJS-сервисов с двумя реализациями: `LoggerService`
(implements `LoggerService from @nestjs/common`) и `AppLogger` (extends
`ConsoleLogger` с дополнительным Winston-транспортом). Поддерживает три канала
вывода: console, файл (`file.log`, `exceptions.log`, `rejections.log` в dev) и
внешние системы (Elasticsearch в production, Logstash по UDP, Sentry). Включает
декораторы `MethodLogger`, `ClassLogger`, `LogDecorator` для автоматического
логирования методов.

#### API surface / Состав API

- `LoggerService` (`lib/logger.service.ts`) — имплементирует `CommonLogger`,
  принимает в конструкторе `(service: string, levels: Levels, transports: Transport[],
  exceptionHandlers: Transport[], rejectionHandlers: Transport[])`. Методы:
  `log()`, `error()`, `warn()`, `debug()`, `verbose()` — все пишут в Winston
  и stdout через `console.log('after …')` (debug-print).
- `AppLogger` — `@Injectable({ scope: Scope.TRANSIENT })`, extends `ConsoleLogger`.
  Принимает `ILoggerConfig` через `@InjectLoggerConfig()`. Инициализирует Sentry
  один раз (singleton-флаг `isSentryInit`), создаёт Winston-логгер с file
  transport (dev) или ES/Logstash (prod). Методы: `debug()`, `debugMethod()`,
  `error()` (отправляет в Sentry если `opts.sentry !== false`),
  `errorMethod()`, `warn()`, `log()`, `setupFrom()`, `setPrefix()`.
- **Levels** (`lib/levels.ts`) — `{ fatal: 0, error: 1, warn: 2, info: 3, debug: 4, trace: 5 }`.
- **Transports** (`lib/transports.ts`) — `getTransports()`: production →
  `ElasticsearchTransport` (level из `LOGGING_LEVEL`, host из `LOGGING_NODE` и
  `LOGGING_HOST`); dev → `Console` + `File('file.log')`. `Transport = wTransports.Console | wTransports.File | ElasticsearchTransport`.
- **Handlers** (`lib/handlers.ts`) — `getExceptionHandlers()`,
  `getRejectionHandlers()` — в dev пишут в `exceptions.log` / `rejections.log`,
  в production — пустые массивы.
- **Decorators** (`lib/logger.decorator.ts`, `lib/decorator/*`) — `Logger(prefix)`,
  `ClassLogger({ debug })`, `MethodLogger({ debug, logger })`, `LogDecorator({ bubble, logger })`,
  `SERVICE_LOGGER_KEY`.
- **Utils** — `InjectLoggerConfig()`, `LOGGER_CONFIG_KEY`, `createLoggerProvider(prefix)`,
  `createLoggerProviders()`, `getParsedResult()`, `formatErrMessage()`.
- **Options** (`lib/options.ts`) — `format` (Winston JSON), `transports`,
  `exceptionHandlers`, `rejectionHandlers`, `logger` (instance),
  `newLogger(service: string)`.
- **Зависимости:** `winston` ^3.19.0, `winston-elasticsearch` ^0.19.0,
  `winston-transport` ^4.7.0, `winston3-logstash-transport` ^1.2.3,
  `logform` ^2.6.0, `@sentry/node` ^7.0.0, `@nestjs/common` ^11.1.23.

#### Configuration / Конфигурация

`ILoggerConfig` (`lib/logger.types.ts`):
```ts
interface ILoggerConfig {
  level: string;          // 'info' | 'debug' | ...
  dist?: string;          // путь к логам (default: 'logs')
  color?: boolean;        // ANSI-цвета в console
  sentryDsn?: string;     // инициализирует Sentry при первом AppLogger
  transports?: transport[]; // кастомные Winston-транспорты
  exceptionHandlers?: transport[];
  rejectionHandlers?: transport[];
  logstashHost?: string;  // UDP-хост для Logstash
  logstashPort?: number;
  logstashMode?: 'udp';
}
```
Env-vars: `LOGGING_LEVEL`, `LOGGING_NODE`, `LOGGING_HOST`, `NODE_ENV` (для
выбора dev/prod-транспортов), `APP_NAME` (используется в `new Logger(...)`).

#### Usage example / Пример использования

```ts
import { LoggerModule, LoggerService, ILoggerConfig } from '@kvads/logger-module';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (cfg: ConfigService): ILoggerConfig => ({
        level: cfg.get('LOG_LEVEL', 'info'),
        dist: 'logs',
        sentryDsn: cfg.get('SENTRY_DSN'),
        logstashHost: cfg.get('LOGSTASH_HOST'),
        logstashPort: cfg.get('LOGSTASH_PORT'),
        logstashMode: 'udp',
      }),
      inject: [ConfigService],
    }),
  ],
})
export class AppModule {}

// В сервисе:
@Injectable()
export class MyService {
  constructor(private readonly logger: LoggerService) {}
  doWork() { this.logger.log('doing work'); }
}
```

> **Inherited wisdom:** `AppLogger` — TRANSIENT-scope. Winston-инстанс —
> module-level singleton (`let winstonLogger: WinstonLogger`). Sentry-init
> guarded флагом `isSentryInit`. Несколько AppLogger'ов в одном процессе
> делят один Winston-инстанс.

---

### 5. `@kvads/minio-client-module`

#### Purpose / Назначение

Обёртка над `nestjs-minio-client` (которая сама оборачивает официальный
`minio` SDK) для безопасной работы с S3-совместимым хранилищем MinIO. Три
основные операции: `presignedPutObject` (временный URL для upload),
`putObject` (прямой upload из backend), `presignedGetObject` (временный URL
для download). TTL presigned URL задаётся `MINIO_PRESIGNED_TTL_SECONDS`
(60..900 секунд, по умолчанию 300 = 5 минут).

#### API surface / Состав API

- `MinioClientModule` — декорирует вложенный `MinioModule.registerAsync(...)` из
  `nestjs-minio-client`. Использует `ConfigModule` + `ConfigService` для
  чтения env-vars. Провайдит и экспортит `MinioClientService`.
- `MinioClientService` (`lib/minio-client.service.ts`):
  - `constructor(minioService: MinioService, configService: ConfigService)` —
    инжектит `MinioService` от `nestjs-minio-client` и читает TTL из
    `MINIO_PRESIGNED_TTL_SECONDS` (невалидное значение → ошибка на старте).
  - `presignedPutObject({ bucketName, objectName }): Promise<string>`
    — возвращает временный URL для загрузки (TTL в секундах).
  - `putObject({ bucketName, objectName, buffer, size, contentType }): Promise<UploadedObjectInfo>`
    — `buffer: Buffer`, `size: number`, `contentType: string`. Метаданные:
    `{ 'Content-Type': contentType }`.
  - `presignedGetObject({ bucketName, objectName }): Promise<string>`
    — возвращает временный URL для скачивания (TTL в секундах).
  - Tenant-префикс ключа (`<organizationId>/<objectName>`) и allowlist
    бакета живут в `api-gateway/src/media/media.service.ts`, не в модуле.
- **Зависимости:** `minio` ^7.1.3, `nestjs-minio-client` ^2.2.0,
  `@nestjs/common` ^11.1.23, `@nestjs/config` ^4.0.4.

#### Configuration / Конфигурация

Настройки читаются через `ConfigService`:

| Env var | Default | Обязателен |
|---------|---------|------------|
| `MINIO_ENDPOINT` | `127.0.0.1` | нет |
| `MINIO_PORT` | `9000` | нет |
| `MINIO_ACCESS_KEY` | — | **да** (fail-fast) |
| `MINIO_SECRET_KEY` | — | **да** (fail-fast) |
| `MINIO_PRESIGNED_TTL_SECONDS` | `300` | нет (60..900, fail-fast) |
| `MINIO_BUCKET_NAME` | `bucket` | нет (читает `MediaService`) |
| `MINIO_USE_SSL` | `false` | нет (`true`/`false`, fail-fast при ином значении) |
| `signatureVersion` | `v4` (жёстко) | — |

> **Security note:** дефолтных credentials больше нет. Без
> `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` модуль падает на старте;
> dev/test значения задаются явно в `infra/*/docker-compose.*`.

#### Usage example / Пример использования

```ts
import { MinioClientService, MinioClientModule } from '@kvads/minio-client-module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot(), MinioClientModule],
})
export class StorageModule {}

// Presigned upload (обычно возвращается клиенту):
@Injectable()
export class UploadController {
  constructor(private readonly minio: MinioClientService) {}

  @Get('upload-url')
  async getUploadUrl(@Query('object') object: string) {
    return this.minio.presignedPutObject({ bucketName: 'bucket', objectName: object });
  }
}
```

---

### 6. `@kvads/novu-module`

#### Purpose / Назначение

Тонкая обёртка над официальным `@novu/node` SDK v2.6.6 для отправки
multichannel уведомлений (email, push, in-app, SMS). Используется сервисами,
которым нужно триггерить уведомления пользователям (например, новый
`publication`, успешная оплата, приглашение в `team`).

#### API surface / Состав API

- `NovuModule` — обычный `@Module({ providers: [NovuService], exports: [NovuService] })`
  + статический `forRoot(options: any)` (для совместимости с NestJS dynamic
  module pattern), который возвращает global-модуль с `NOVU_OPTIONS`-провайдером.
- `NovuService` — `@Injectable()`, конструктор `@Inject("NOVU_OPTIONS")
  options: NovuModuleOptions`. Поле `client: Novu` инициализируется через
  `new Novu(options.apiKey)`. Метод `getClient(): Novu` — accessor.
- `NovuModuleOptions` (`lib/novu.interfaces.ts`) — `{ apiKey: string }`.
- **Зависимости:** `@novu/node` ^2.6.6, `@nestjs/common` ^11.1.23, `rxjs` ^7.8.1.
- **Не типизированы:** `forRoot(options: any)` принимает `any`; передавайте
  объект с полем `apiKey` (или расширьте `NovuModuleOptions`).

#### Configuration / Конфигурация

Требуется **одна** обязательная env-vars (через `forRoot`):
- `NOVU_API_KEY` — project API key из Novu Dashboard → Settings → API Keys.

> **Inherited wisdom:** `NOVU_API_KEY` отсутствует в `start:dev` →
> `start:dev` падает с ошибкой конфигурации. Перед локальным запуском
> заведите ключ в `.env`. Это **известная проблема** (см. AGENTS.md
> «Known issues»).

#### Usage example / Пример использования

```ts
import { NovuModule, NovuService } from '@kvads/novu-module';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    NovuModule.forRootAsync({
      useFactory: (cfg: ConfigService) => ({ apiKey: cfg.get('NOVU_API_KEY')! }),
      inject: [ConfigService],
    }),
  ],
})
export class NotificationsModule {}

// В сервисе:
@Injectable()
export class PaymentService {
  constructor(private readonly novu: NovuService) {}

  async notify(userId: string, planName: string) {
    await this.novu.getClient().trigger({
      name: 'payment-succeeded',
      to: { subscriberId: userId },
      payload: { plan: planName },
    });
  }
}
```

---

### 7. `@kvads/pexels-module`

#### Purpose / Назначение

HTTP-клиент к Pexels API (`https://api.pexels.com/v1/search`) с **встроенным
Redis-кэшем** через `@nestjs/cache-manager` + `cache-manager-redis-yet`. На
запрос `(query, page)` возвращает массив `photos` (метаданные изображений).
Если `redis.url` не задан — автоматически фоллбечит на in-memory cache
(createCache()). Используется CMS / publications для поиска cover-картинок.

#### API surface / Состав API

- `PexelsModule.register(config: ConfigFactory<RedisConfig & CacheConfig & PexelsConfig>): DynamicModule` —
  статический метод. Создаёт `ConfigModule.forRoot({ load: [config] })`,
  `CacheModule.registerAsync<RedisClientOptions>` (с Redis если задан `url`,
  иначе memory-store), `APP_INTERCEPTOR: CacheInterceptor`, провайдер
  `PEXELS_CONFIG` и `PexelsService`.
- `PexelsService` (`src/pexels.service.ts`):
  - Constructor `(@Inject(CACHE_MANAGER) cacheManager: Cache, configService: ConfigService)`.
  - `private readonly BASE_URL = 'https://api.pexels.com/v1/search'`.
  - `parseContent(raw: JSON): PexelsRequestDto` — class-transformer.
  - `searchImage(request: PexelsRequestDto): Promise<PexelsResponseDto>` —
    cache-key = `${query}_${page}`; cache-hits → парсинг JSON; miss → HTTP-GET
    с `Authorization: <auth_token>`. Возвращает срез `photos[begin..end]`.
- **DTO** (`src/dto/`):
  - `PexelsRequestDto` — `query: string`, `page: number (1-80)`, `begin: number
    (1-80)`, `end: number (1-80)`. Consts: `MAX_IMAGES_COUNT = 80`,
    `MIN_IMAGES_COUNT = 1`.
  - `PexelsResponseDto` — `photos: PexelsImageDto[]`, `total_results`,
    `prev_page?`, `next_page?`.
  - `PexelsImageDto` — `id, width, height, url, src: ImageSrcDto, alt`.
  - `ImageSrcDto` (interface) — `original, large2x, large, medium, small,
    portrait, landscape, tiny`.
- **Controllers** (`src/pexels.controller.ts`):
  - `@Controller('image')` с `@Get()` → `get(@Param() params: PexelsRequestDto)`
    → `imageService.searchImage(params)`.
- **Validators** (`src/validators/amount.constraint.ts`):
  - `AmountConstraint` — `args.constraints[0] + amount` в диапазоне
    `[args.constraints[1], args.constraints[2]]`. Custom message
    `"PexelsRequestDto::amount: …"`.
- **Factories** (`src/factories/`):
  - `RedisStoreFactory` — `redisStore.redisStore({ url })`.
  - `MemoryStoreFactory` — in-memory fallback.
  - `CacheStoreFactory` — общий интерфейс.
- **Config** (`src/config/`):
  - `redis.config.ts` — `url: 'redis://localhost:6379'`.
  - `cache.config.ts` — `ttl: 5, max: 10` (секунды и items).
  - `pexels.config.ts` — `auth_token: 'a7A5…'`.
  - `configuration.ts` — merged default.
  - `configuration.interface.ts` — `RedisConfig { url }`, `CacheConfig {
    ttl, max }`, `PexelsConfig { redis, cache, auth_token }`.
- **Зависимости:** `@nestjs/cache-manager` ^3.1.2, `cache-manager` ^7.2.8,
  `cache-manager-redis-yet` ^5.1.5, `redis` ^4.6.10, `class-transformer`,
  `class-validator`, `node-fetch`.

#### Configuration / Конфигурация

Через `PexelsModule.register(config)` где `config` — factory возвращающая:
```ts
{
  redis: { url: 'redis://localhost:6379' },  // optional, fallback memory
  cache: { ttl: 5, max: 10 },                 // seconds, items
  auth_token: '<PEXELS_API_KEY>',             // required
}
```
Без `redis.url` автоматически используется `createCache()` (in-memory). TTL
по умолчанию 5 секунд — **специально короткий** для dev/test.

#### Usage example / Пример использования

```ts
import { PexelsModule, PexelsService, PexelsRequestDto } from '@kvads/pexels-module';
import { Module, Get, Param } from '@nestjs/common';
import configuration from '@kvads/pexels-module/config';

@Module({
  imports: [
    PexelsModule.register(() => ({
      redis: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
      cache: { ttl: 60, max: 100 },
      auth_token: process.env.PEXELS_API_KEY!,
    })),
  ],
})
export class CmsModule {}

// Использование:
const dto: PexelsRequestDto = { query: 'cat', page: 1, begin: 1, end: 10 };
const result = await pexelsService.searchImage(dto);
// result.photos → массив из 10 PexelsImageDto (срез [1..10])
```

---

### 8. `@kvads/posthog-module`

#### Purpose / Назначение

Обёртка над `posthog-node` v5.36.5 для product analytics и performance
telemetry. Включает **глобальный `NestInterceptor`** (`PostHogInterceptor`),
который автоматически захватывает `$performance_event` для каждого
HTTP/RPC/gRPC запроса (с `duration_ms`, `status: 'success' | 'error'`,
`route: Controller.handler`, `method`). Перехватчик **не должен ломать пайплайн** —
все ошибки в `client.capture()` глотаются.

#### API surface / Состав API

- `PostHogModule` — `@Module({ providers: [PostHogService], exports:
  [POSTHOG_TOKEN, PostHogService] })`. Два статических метода:
  - `forRoot(options: PostHogModuleOptions)` — sync, возвращает global
    DynamicModule с провайдерами `POSTHOG_MODULE_OPTIONS`, `POSTHOG_TOKEN`
    (через `useFactory: () => new PostHog(options.apiKey, { host: options.host
    ?? 'https://us.i.posthog.com' })`), `PostHogService`, `APP_INTERCEPTOR:
    PostHogInterceptor`.
  - `forRootAsync(asyncOptions: PostHogModuleAsyncOptions)` — async,
    идентичная структура, но `POSTHOG_MODULE_OPTIONS` идёт через
    `useFactory` + `inject`.
- `PostHogService` — `@Injectable()`, `@Inject(POSTHOG_TOKEN) client: PostHog`.
  `getClient(): PostHog` — accessor.
- `PostHogInterceptor` (`lib/posthog.interceptor.ts`) — implements
  `NestInterceptor`. В `intercept(context, next)`:
  - `start = Date.now()`, `meta = this.extractMeta(context)`.
  - `next.handle().pipe(tap(...), catchError(err => throwError(() => err)))`.
  - `extractMeta` различает `context.getType() === 'rpc'` (gRPC → `data.method`)
    и HTTP/GraphQL (`req.method`, `req.url`).
  - `capture({...})` шлёт event `$performance_event` с полями
    `$performance_event_type: 'network'`, `route`, `method`, `duration_ms`,
    `status`, `error?`, `...properties`.
- `POSTHOG_TOKEN = 'postHogToken'`, `POSTHOG_MODULE_OPTIONS =
  'POSTHOG_MODULE_OPTIONS'` (`posthog.constants.ts`).
- `PostHogModuleOptions` — `{ apiKey: string; host?: string }`.
- `PostHogModuleAsyncOptions` — `{ useFactory, inject? }`.
- **Зависимости:** `posthog-node` ^5.36.5, `rxjs` ^7.8.1,
  `@nestjs/common` ^11.1.23, `@nestjs/core` ^11.1.23.

#### Configuration / Конфигурация

```ts
interface PostHogModuleOptions {
  apiKey: string;                                  // required
  host?: string;                                   // default 'https://us.i.posthog.com'
}
```

> **Inherited wisdom:** `distinctId` всегда `'backend'` — модуль не
> идентифицирует конкретного юзера, только endpoint-level события. Если
> нужен user-level tracking, вызывайте `client.capture({ distinctId:
> userId, event: '…' })` напрямую через `getClient()`.

#### Usage example / Пример использования

```ts
import { PostHogModule, PostHogService } from '@kvads/posthog-module';
import { Module, Injectable } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    PostHogModule.forRootAsync({
      useFactory: (cfg: ConfigService) => ({
        apiKey: cfg.get('POSTHOG_API_KEY')!,
        host: cfg.get('POSTHOG_HOST', 'https://eu.i.posthog.com'),
      }),
      inject: [ConfigService],
    }),
  ],
})
export class AppModule {}

// Custom event в сервисе:
@Injectable()
export class PublicationService {
  constructor(private readonly ph: PostHogService) {}

  async publish(publicationId: string, userId: string) {
    this.ph.getClient().capture({
      distinctId: userId,
      event: 'publication_created',
      properties: { publicationId },
    });
  }
}
```

> **Inherited wisdom:** interceptor шлёт `distinctId: 'backend'` —
> агрегируйте по `route` или `properties.url`, не по distinctId.

---

### 9. `@kvads/sentry-module`

#### Purpose / Назначение

Bootstrap-обёртка над `@sentry/nestjs` + `@sentry/node` v10.56. Не
предоставляет провайдеров — это модуль-маркер, вызывающий `Sentry.init()` в
рантайме через `initSentry(options)`. Используется в `main.ts` каждого
микросервиса для инициализации Sentry SDK до старта приложения.

#### API surface / Состав API

- `SentryModule` — `@Module({ imports: [], controllers: [], providers: [],
  exports: [] })`. Статический `forRoot(_options: any): { module:
  SentryModule, global: true }`. **Параметр `_options` сейчас
  игнорируется** (префикс `_` сигнализирует о неиспользовании). Реальная
  инициализация — через отдельный `initSentry()`.
- `initSentry(options: SentryModuleOptions): void` (`lib/sentry.init.ts`):
  - `Sentry.init({ dsn: options.dsn, environment: options.environment ??
    process.env.NODE_ENV ?? 'development', tracesSampleRate:
    options.tracesSampleRate ?? 0.1, release: process.env.npm_package_version
    ?? '0.0.0' })`.
- `SentryModuleOptions` (`lib/sentry.interfaces.ts`):
  ```ts
  { dsn: string; environment?: string; tracesSampleRate?: number; }
  ```
- **Зависимости:** `@sentry/nestjs` ^10.56.0, `@sentry/node` ^10.56.0,
  `@nestjs/common` ^11.1.23, `@nestjs/core` ^11.1.23, `rxjs` ^7.8.1.

#### Configuration / Конфигурация

Обязательно: `SENTRY_DSN` (DSN из Sentry project settings). Опционально:
`SENTRY_ENVIRONMENT` (default = `NODE_ENV` || `'development'`),
`SENTRY_TRACES_SAMPLE_RATE` (default `0.1` = 10% транзакций),
`SENTRY_RELEASE` (default = `npm_package_version` или `'0.0.0'`).

> **Inherited wisdom:** `forRoot()` в текущей реализации — заглушка.
> Вызывайте `initSentry()` напрямую в `bootstrap()` или `main.ts`. Пример
> правильного использования ниже.

#### Usage example / Пример использования

```ts
// apps/backend/api-gateway/src/main.ts
import { initSentry, SentryModuleOptions } from '@kvads/sentry-module';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const sentryOptions: SentryModuleOptions = {
    dsn: process.env.SENTRY_DSN!,
    environment: process.env.NODE_ENV,
    tracesSampleRate: parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE ?? '0.1'),
  };
  initSentry(sentryOptions);

  const app = await NestFactory.create(AppModule);
  // SentryModule.forRoot(sentryOptions); // опционально — помечает глобально
  await app.listen(3001);
}
bootstrap();
```

---

### 10. `@kvads/tgstat-module`

#### Purpose / Назначение

HTTP-клиент к Telegram statistics API `https://api.tgstat.ru/`. Предоставляет
пять методов: `addChannel`, `getChannelInfo`, `getChannelStat`, `getPostInfo`,
`getPostStat`. Использует `@nestjs/axios` (`HttpModule.registerAsync`) с
настраиваемыми timeout и maxRedirects. Все запросы — `firstValueFrom(...pipe(catchError(...)))`
с логированием ошибки в `ConsoleLogger`.

#### API surface / Состав API

- `TGStatModule` (`lib/tgstat.module.ts`):
  ```ts
  @Module({
    imports: [
      ConfigModule.forRoot({ isGlobal: true, load: [config] }),
      HttpModule.registerAsync({
        imports: [ConfigModule],
        useFactory: (cfg) => ({
          timeout: cfg.get('HTTP_TIMEOUT') || 5000,
          maxRedirects: cfg.get('HTTP_MAX_REDIRECTS') || 5,
        }),
        inject: [ConfigService],
      }),
    ],
    providers: [TGStatService],
    exports: [TGStatService],
  })
  export class TGStatModule {}
  ```
- `TGStatService` (`lib/tgstat.service.ts`):
  - `token: string` (поле, но **не инициализируется** — известная TODO).
  - `constructor(httpService: HttpService, logger: ConsoleLogger)`.
  - `addChannel(request: AddChannelRequestDto): Promise<AddChannelResponseDto>` →
    POST `https://api.tgstat.ru/channels/add`.
  - `getChannelInfo(request: GetChannelInfoRequestDto): Promise<GetChannelInfoResponseDto>`
    → GET `https://api.tgstat.ru/channels/get?channelId={id}&token={token}`.
  - `getChannelStat(request: GetChannelStatRequestDto): Promise<GetChannelStatResponseDto>`
    → GET `https://api.tgstat.ru/channels/stat?channelId={id}&token={token}`.
  - `getPostInfo(request: GetPostInfoRequestDto): Promise<GetPostInfoResponseDto>`
    → GET `https://api.tgstat.ru/posts/get?postId={id}&token={token}`.
  - `getPostStat(request: GetPostStatRequestDto): Promise<GetPostStatResponseDto>`
    → GET `https://api.tgstat.ru/posts/stat?postId={id}&token={token}`.
- **DTO** (`lib/dto/`):
  - `AddChannelRequestDto` — `channelName, country, language, category`.
  - `AddChannelResponseDto` — `status: 'pending'|'ok'|'error'`, `error?`, `response?`.
  - `AddChannelErrorResponseDto` — type union: `'wrong_channel_name' | 'channel_already_exist'`.
  - `GetChannelInfoRequestDto` — `channelId: string`.
  - `GetChannelInfoSuccessResponseDto` — `id, link, username, title, about,
    category, country, language, image100, image640, participants_count,
    tgstat_restrictions: { red_label, black_label }`.
  - `GetChannelStatRequestDto` — `channelId: string`.
  - `GetChannelStatSuccessResponseDto` — `id, username, title, participants_count,
    avg_post_reach, adv_post_reach_12h, adv_post_reach_24h, adv_post_reach_48h,
    err_percent, daily_reach, ci_index, mentions_count, forwards_count,
    mentioning_channels_count`.
  - `GetPostInfoRequestDto` — `postId: string`.
  - `GetPostInfoSuccessResponseDto` — `id, date, views, link, channel_id,
    forwarded_from: null, is_deleted, text, media: Media`.
  - `GetPostStatRequestDto` — `postId: string, group?: string`.
  - `GetPostStatSuccessResponseDto` — `viewsCount, sharesCount, commentsCount,
    reactionsCount, forwardsCount, mentionsCount, forwards: Forward[],
    mentions: any[], views: View[]`.
  - `Forward` — `postId, postLink, postDate, channelId`.
  - `View` — `date, viewsGrowth`.
  - `Media` — `media_type, caption`.
- **Config** (`lib/common/configs/`): `Config { tgstat: { key: string } }` (пустой по умолчанию).
- **Зависимости:** `@nestjs/axios` ^4.0.1, `axios` ^1.6.0, `@nestjs/common`
  ^11.1.23, `@nestjs/config` ^4.0.4, `class-validator` ^0.15.1, `rxjs` ^7.8.2.

#### Configuration / Конфигурация

Env-vars: `HTTP_TIMEOUT` (default `5000` ms), `HTTP_MAX_REDIRECTS` (default
`5`), `TGSTAT_KEY` (для заполнения `config.tgstat.key`, **сейчас не
используется сервисом** — `this.token` остаётся `undefined`, что ломает
URL). Production fix: установить `token` явно в `OnModuleInit` или
переопределить сервис.

> **Inherited wisdom:** `token` — **известный баг** (исторически TGStat API
> требовал `&token=…`, но новые endpoints переехали на Bearer auth).
> Используйте модуль только с override или ждите фикса.

#### Usage example / Пример использования

```ts
import { TGStatModule, TGStatService } from '@kvads/tgstat-module';
import { Module, Injectable } from '@nestjs/common';
import { GetChannelStatRequestDto, GetChannelStatResponseDto } from '@kvads/tgstat-module';

@Module({ imports: [TGStatModule] })
export class StatsModule {}

@Injectable()
export class ChannelStatsService {
  constructor(private readonly tgstat: TGStatService) {}

  async getStats(channelId: string): Promise<GetChannelStatResponseDto> {
    const dto: GetChannelStatRequestDto = { channelId };
    return this.tgstat.getChannelStat(dto);
  }
}
```

---

### 11. `@kvads/yandex-kassa-module`

#### Purpose / Назначение

HTTP-клиент к Yandex Kassa (YooKassa) API `https://api.yookassa.ru/v3/payments`
для создания платежей. Поддерживает **только одну операцию** — `createPayment`
(POST с `idempotenceKey`, `amount`, `description`, `receipt`, `recipient`,
`payment_token`, `payment_method_id`, `payment_method_data`, `confirmation`,
`save_payment_method`, `capture`, `client_ip`, `metadata`, `airline`,
`transfers`, `deal`, `fraud_data`, `merchant_customer_id`). Содержит
**обширный DTO-каталог** для всех атрибутов платежа.

#### API surface / Состав API

- `YaKassaModule` (`lib/yakassa.module.ts`):
  ```ts
  @Module({
    providers: [YaKassaService, ConfigService, HttpService],
    exports: [YaKassaService],
  })
  export class YaKassaModule {}
  ```
  > Примечание: `ConfigService` и `HttpService` объявлены как `providers`,
  > а не `imports` — это означает, что consuming-сервис должен импортировать
  > `ConfigModule` и `HttpModule` отдельно. Шаблон — `imports: [ConfigModule,
  > HttpModule, YaKassaModule]`.
- `YaKassaService` (`lib/yakassa.service.ts`):
  - `constructor(httpService: HttpService, logger: ConsoleLogger)`.
  - `createPayment(request: CreatePaymentRequest): Promise<CreatePaymentResponse>` →
    POST `https://api.yookassa.ru/v3/payments`. `firstValueFrom(...pipe(catchError(...)))`.
- **DTO-каталог** (`lib/dto/`, 19 файлов):
  - `airline.ts` — `Airline` (для авиабилетов).
  - `amount.ts` — `Amount` (`value`, `currency`).
  - `card.ts` — `Card` (платёжные данные карты).
  - `confirmation.ts` — `Confirmation` (`type`, `return_url`, `confirmation_url`).
  - `createPayment.ts` — `CreatePaymentRequest`, `CreatePaymentResponse`,
    `CancellationDetails`.
  - `customer.ts` — `Customer`.
  - `currency.ts` — `Currency`.
  - `deal.ts` — `Deal` (для безопасных сделок).
  - `fraudData.ts` — `FraudData`.
  - `leg.ts` — `Leg` (авиа).
  - `markQuantity.ts` — `MarkQuantity` (маркировка товаров).
  - `passenger.ts` — `Passenger` (авиа).
  - `payment.ts` — `Payment` (полная модель платежа), `authorizationDetails`.
  - `paymentMethod.ts` — `PaymentMethod` (`type`, `id`, `saved`, `title`,
    `card?`).
  - `receipt.ts` — `Receipt` (54-ФЗ).
  - `receiptItem.ts` — `ReceiptItem`.
  - `recipient.ts` — `Recipient` (`account_id`, `gateway_id?`).
  - `settlement.ts` — `Settlement`.
  - `threeDSecure.ts` — `ThreeDSecure`.
  - `transfer.ts` — `Transfer`.
- **Ключевые поля `Payment`:**
  - `id: string (UUID)`, `status: 'pending'|'waiting_for_capture'|'succeeded'|'canceled'`.
  - `amount: Amount`, `income_amount?: Amount`, `description?: string`.
  - `recipient: Recipient`, `payment_method?: PaymentMethod`.
  - `captured_at?: string (ISO 8601)`, `created_at: string (ISO 8601)`,
    `expires_at?: string (ISO 8601)`.
  - `confirmation?: Confirmation`, `test: boolean`, `refunded_amount: Amount`.
  - `paid: boolean`, `refundable: boolean`,
    `receipt_registration?: 'pending'|'succeeded'|'canceled'`.
  - `metadata?: { [k: string]: any }`, `cancellation_details: { [k: string]: any }`.
  - `authorization_details: string` → см. `authorizationDetails`:
    `rrn?`, `auth_code?`, `three_d_secure: ThreeDSecure`, `transfers?: Transfer[]`,
    `deal?: Deal`, `merchant_customer_id?: string`.
- **Зависимости:** `@nestjs/axios` ^4.0.1, `axios` ^1.10.0, `@nestjs/common`
  ^11.1.23, `@nestjs/config` ^4.0.4, `class-validator` ^0.15.1, `rxjs` ^7.8.2.
  Версия пакета: `0.0.106`.

#### Configuration / Конфигурация

`YaKassaService` не читает env-vars напрямую. Аутентификация YooKassa
выполняется через Basic Auth: `<shop_id>:<secret_key>`, передаваемый
HTTP-клиентом. Перед использованием модуля необходимо:

1. Получить `shop_id` и `secret_key` в YooKassa Dashboard.
2. Настроить axios-интерсептор (в consuming-сервисе), добавляющий
   `Authorization: Basic base64(shop_id:secret_key)`.
3. Импортировать `ConfigModule.forRoot()` и `HttpModule.register({...})` в
   consuming-сервис.

> **Inherited wisdom:** модуль **не провайдит `ConfigService` и `HttpService`**
> как `imports` — только как `providers`. Это типичная ошибка интеграции.
> Всегда добавляйте `imports: [ConfigModule, HttpModule]` в consuming-модуль
> или используйте `ConfigModule.forFeature()` / `HttpModule.register()`.

#### Usage example / Пример использования

```ts
import { YaKassaModule, YaKassaService, CreatePaymentRequest, Amount, Confirmation } from '@kvads/yandex-kassa-module';
import { Module, Injectable } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule, HttpService } from '@nestjs/axios';
import { Base64 } from 'js-base64';

@Module({
  imports: [
    ConfigModule.forRoot(),
    HttpModule.registerAsync({
      useFactory: (cfg: ConfigService) => ({
        headers: {
          Authorization: `Basic ${Base64.encode(`${cfg.get('YK_SHOP_ID')}:${cfg.get('YK_SECRET_KEY')}`)}`,
          'Content-Type': 'application/json',
        },
      }),
      inject: [ConfigService],
    }),
    YaKassaModule,
  ],
})
export class PaymentsModule {}

// Использование:
@Injectable()
export class PaymentService {
  constructor(private readonly yk: YaKassaService) {}

  async create(amount: number, currency: string, returnUrl: string) {
    const request: CreatePaymentRequest = {
      idempotenceKey: crypto.randomUUID(),
      amount: { value: amount.toFixed(2), currency } as Amount,
      capture: true,
      confirmation: { type: 'redirect', return_url: returnUrl } as Confirmation,
      description: `Order #${Date.now()}`,
    };
    return this.yk.createPayment(request);
  }
}
```

---

## Сводная таблица зависимостей / Dependencies summary

| Module | NPM package | Key external deps |
|--------|-------------|-------------------|
| `@kvads/common-module` | (workspace) | `@nestjs/microservices`, `rxjs`, `@kvads/proto` |
| `@kvads/edgedb-module` | (placeholder) | — |
| `@kvads/gel-module` | (workspace) | `gel` ^2.2, `@nestjs/common` |
| `@kvads/logger-module` | (workspace) | `winston` ^3.19, `winston-elasticsearch`, `winston3-logstash-transport`, `@sentry/node` |
| `@kvads/minio-client-module` | (workspace) | `minio` ^7.1, `nestjs-minio-client` ^2.2 |
| `@kvads/novu-module` | (workspace) | `@novu/node` ^2.6 |
| `@kvads/pexels-module` | (workspace) | `@nestjs/cache-manager`, `cache-manager-redis-yet`, `redis` |
| `@kvads/posthog-module` | (workspace) | `posthog-node` ^5.36, `rxjs` |
| `@kvads/sentry-module` | (workspace) | `@sentry/nestjs` ^10.56, `@sentry/node` ^10.56 |
| `@kvads/tgstat-module` | (workspace) | `@nestjs/axios`, `axios` ^1.6 |
| `@kvads/yandex-kassa-module` | (workspace) | `@nestjs/axios`, `axios` ^1.10 |

---

## Build & Lint

Все модули собираются одинаково (см. AGENTS.md §«Quick-start commands»):

```bash
# Один модуль
pnpm --filter @kvads/<name>-module build

# Все shared-модули (после proto build)
pnpm build:sequential    # рекомендуется для clean build
```

Линтер (eslint) запускается из корня: `pnpm lint` (применяется ко всем
пакетам, включая modules). См. AGENTS.md §«Known issues» для частых ошибок
окружения (Node 22.9.0 mismatch, `payment-service` WIP).

---

## Inherited wisdom / Что мы уже знаем

1. **edgedb-module — placeholder.** Не импортировать. Использовать
   `@kvads/gel-module`. Каталог сохранён только как маркер pnpm-workspace.
2. **gel-module `client: any` — намеренно.** Полная типизация — после
   `pnpm generate:edgeql`.
3. **logger-module Sentry-init guarded флагом `isSentryInit`.** Winston —
   module-level singleton. Несколько AppLogger'ов делят один инстанс.
4. **posthog-module `distinctId: 'backend'`** — endpoint-level, не user-level.
   Для user-level вызывайте `client.capture({ distinctId: userId })` напрямую.
5. **tgstat-module `token` не инициализируется** — известный TODO. Требует
   override сервиса или fix.
6. **yandex-kassa-module `ConfigService`/`HttpService` — `providers`, не
   `imports`.** Consuming-сервис должен импортировать их отдельно.
7. **novu-module требует `NOVU_API_KEY` в env** — `start:dev` упадёт без него.
8. **minio-client-module требует `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY`** —
   без них падает на старте (дефолтных credentials нет); TTL presigned URL
   задаётся `MINIO_PRESIGNED_TTL_SECONDS` в секундах; `MINIO_USE_SSL`
   (`true`/`false`, default `false`) включает TLS, иное значение — fail-fast.
9. **common-module — самый «универсальный»**: 19 `*_SERVICE_CLIENT_OPTIONS`
   покрывают все gRPC-коммуникации в проекте.
10. **sentry-module `forRoot()` — заглушка.** Реальная инициализация через
    `initSentry()` в `main.ts`.
