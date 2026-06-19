# Packages

> Каталог всех 23 workspace-пакетов monorepo: 6 backend services, 3 frontend apps,
> 11 shared modules, 3 shared libraries. Первичные заголовки на русском, code/commands
> на английском. Источник истины — `pnpm-workspace.yaml` и `package.json` каждого
> пакета.

## Содержание / Table of contents

- [Backend services (6)](#backend-services)
- [Frontend apps (3)](#frontend-apps)
- [Shared NestJS modules (11)](#shared-nestjs-modules)
- [Shared libraries (3)](#shared-libraries)
- [Сводная таблица зависимостей / Dependency matrix](#dependency-matrix)
- [Правила добавления пакетов / How to add a package](#how-to-add-a-package)

---

## Backend services

NestJS-микросервисы в `apps/backend/`. Каждый сервис — самостоятельное gRPC-приложение,
общается с другими сервисами через `@kvads/proto` и хранит данные в Gel
(`dbschema/`). Сборка: `pnpm --filter @kvads/<name> build`. Запуск dev-режима:
`pnpm --filter @kvads/<name> start:dev`.

| # | Package | Path | gRPC port | Назначение / Purpose |
|---|---------|------|-----------|----------------------|
| 1 | `@kvads/api-gateway` | `apps/backend/api-gateway/` | `:3001` HTTP/GQL | Единая точка входа: GraphQL + REST, маршрутизация в gRPC-сервисы |
| 2 | `@kvads/auth-service` | `apps/backend/auth-service/` | `:4001` | Аутентификация, JWT, аккаунты, организации, роли, API-ключи |
| 3 | `@kvads/cms-service` | `apps/backend/cms-service/` | `:4002` | CMS: контент, планы публикаций, публикации, заказы (joins/views/emojis) |
| 4 | `@kvads/telegram-service` | `apps/backend/telegram-service/` | `:4003` | Telegram-интеграция: каналы, посты, боты, медиа-обработка (sharp/ffprobe) |
| 5 | `@kvads/payment-service` | `apps/backend/payment-service/` | `:4004` | Платежи (WIP): Stripe/YooKassa, крипто-инвойсы через wagmi/viem |
| 6 | `@kvads/billing-service` | `apps/backend/billing-service/` | `:4005` | Биллинг (WIP): wallet, ledger, подписки, ресурсные бакеты |

### `@kvads/api-gateway`

- **Path:** `apps/backend/api-gateway/`
- **Purpose:** Единственная HTTP/GraphQL точка входа. Резолверы вызывают gRPC-клиенты
  из `@kvads/proto` и собирают ответы для GraphQL.
- **Stack highlights:** `@nestjs/graphql`, `@apollo/server`, `@nestjs/apollo`,
  `@nestjs/microservices` (gRPC client), `passport-jwt`, `bcrypt`, `helmet`,
  `@nestjs/throttler`, `swagger-ui-express`.
- **Workspace deps:** `@kvads/common-module`, `@kvads/minio-client-module`,
  `@kvads/posthog-module`, `@kvads/proto`, `@kvads/sentry-module`.
- **Key scripts:** `pnpm --filter @kvads/api-gateway start:dev`,
  `pnpm --filter @kvads/api-gateway build`.

### `@kvads/auth-service`

- **Path:** `apps/backend/auth-service/`
- **Purpose:** gRPC-сервис аутентификации. Управляет аккаунтами, организациями,
  командами, ролями, инвайтами, API-ключами. Хранит данные в Gel.
- **Stack highlights:** `@nestjs/microservices`, `@nestjs/cache-manager` +
  `cache-manager-redis-yet` + `ioredis` (Redis-кеш сессий), `gel` ORM.
- **Workspace deps:** `@kvads/gel-module`, `@kvads/novu-module`,
  `@kvads/posthog-module`, `@kvads/proto`, `@kvads/sentry-module`.
- **EdgeQL:** `pnpm --filter @kvads/auth-service generate:edgeql`.

### `@kvads/cms-service`

- **Path:** `apps/backend/cms-service/`
- **Purpose:** Ядро продукта — управление контентом, планами публикаций, публикациями
  и заказами (paid actions). Содержит планировщик публикаций (`@nestjs/schedule`)
  и Bull-очереди (`@nestjs/bull`).
- **Stack highlights:** `@nestjs/bull`, `@nestjs/cache-manager`, `@nestjs/schedule`,
  `bull`, `gel`. Читает `dbschema/default.esdl` + `dbqueries/**/*.edgeql`.
- **Workspace deps:** `@kvads/common-module`, `@kvads/gel-module`,
  `@kvads/logger-module`, `@kvads/novu-module`, `@kvads/posthog-module`,
  `@kvads/proto`, `@kvads/sentry-module`, `@kvads/tgstat-module`.
- **Key scripts:** `pnpm --filter @kvads/cms-service generate:edgeql`,
  `pnpm --filter @kvads/cms-service start:dev`.

### `@kvads/telegram-service`

- **Path:** `apps/backend/telegram-service/`
- **Purpose:** Telegram-интеграция. Работает с Telegram MTProto через `telegram` и
  Bot API через `grammy`. Обрабатывает медиа (sharp, ffprobe, simple-thumbnail-ts).
  Интегрируется с Kafka (`kafkajs`), MQTT и NATS для событийной шины.
- **Stack highlights:** `telegram`, `grammy`, `sharp`, `@ffprobe-installer/ffprobe`,
  `kafkajs`, `mqtt`, `nats`, `ioredis`, `bull`, `@nestjs/schedule`.
- **Workspace deps:** `@kvads/common-module`, `@kvads/gel-module`,
  `@kvads/minio-client-module`, `@kvads/novu-module`, `@kvads/posthog-module`,
  `@kvads/proto`, `@kvads/sentry-module`.
- **Key scripts:** `pnpm --filter @kvads/telegram-service start:dev`.

### `@kvads/payment-service`

- **Path:** `apps/backend/payment-service/` (WIP)
- **Purpose:** Платёжный шлюз. Поддержка фиатных провайдеров через
  `@nestjs/axios` и крипто-инвойсов через `wagmi`/`viem`/`@noble/curves`.
- **Stack highlights:** `@wagmi/core`, `@wagmi/connectors`, `viem`, `@noble/curves`,
  `kafkajs`, `mqtt`, `nats`, `redis`, `bull`, `ioredis`.
- **Workspace deps:** `@kvads/gel-module`, `@kvads/minio-client-module`,
  `@kvads/novu-module`, `@kvads/posthog-module`, `@kvads/proto`,
  `@kvads/sentry-module`.
- **Key scripts:** `pnpm --filter @kvads/payment-service start:dev`. **Note:** known
  pre-existing build issues — см. AGENTS.md "Known issues" → `payment-service`.

### `@kvads/billing-service`

- **Path:** `apps/backend/billing-service/` (WIP)
- **Purpose:** Биллинг: wallet (ресурсные бакеты), ledger (транзакционный журнал),
  подписки, инвойсы. Хранит данные в Gel, интегрируется с `payment-service`.
- **Stack highlights:** `@nestjs/bull`, `@nestjs/axios`, `axios`, `gel`.
- **Workspace deps:** `@kvads/common-module`, `@kvads/gel-module`,
  `@kvads/novu-module`, `@kvads/posthog-module`, `@kvads/proto`,
  `@kvads/sentry-module`.
- **Key scripts:** `pnpm --filter @kvads/billing-service start:dev`.

---

## Frontend apps

Astro-приложения в `apps/frontend/`. Каждое собирается отдельно
(`astro build` → `dist/`), запускается dev-сервер на `localhost:3000+`.

| # | Package | Path | Назначение / Purpose |
|---|---------|------|----------------------|
| 1 | `@kvads/app` | `apps/frontend/app/` | Главное CMS-приложение: dashboard, планы, публикации, авторизация |
| 2 | `@kvads/publications` | `apps/frontend/publications/` | Публичный портал публикаций (i18n, Netlify/Vercel deploy) |
| 3 | `@kvads/site` | `apps/frontend/site/` | Маркетинговый/документационный сайт, PWA-ready |

### `@kvads/app`

- **Path:** `apps/frontend/app/`
- **Purpose:** Главное приложение. SSR через `@astrojs/node` (standalone),
  UI на Tailwind + daisyUI, GraphQL-клиент через `@kvads/gql` + `@apollo/client`.
  Аналитика: `posthog-js`. PWA через `@vite-pwa/astro`.
- **Stack highlights:** `astro@^3.6.5`, `@astrojs/tailwind`, `@astrojs/node`,
  `tailwindcss`, `daisyui`, `nanostores`, `posthog-js`, `@apollo/client`.
- **Workspace deps:** `@kvads/gql`.
- **Key scripts:** `pnpm --filter @kvads/app dev` (port 3000),
  `pnpm --filter @kvads/app build`.

### `@kvads/publications`

- **Path:** `apps/frontend/publications/`
- **Purpose:** Публичный портал: SSR через Node/Netlify/Vercel-адаптеры,
  i18n через `astro-i18n`, Tailwind + daisyUI. Без GraphQL-клиента — статический
  контент + edge-rendering.
- **Stack highlights:** `astro@^3.1.0`, `@astrojs/netlify`, `@astrojs/vercel`,
  `@astrojs/node`, `@astrojs/tailwind`, `tailwindcss`, `daisyui`.
- **Workspace deps:** *none* (standalone).
- **Key scripts:** `pnpm --filter @kvads/publications dev`,
  `pnpm --filter @kvads/publications build`.

### `@kvads/site`

- **Path:** `apps/frontend/site/`
- **Purpose:** Маркетинговый сайт и документация. PWA-ready (`posthog-js`,
  `zod` для валидации форм), i18n, ESLint + Prettier, деплой на Netlify/Vercel.
- **Stack highlights:** `astro@^4.0.3`, `@astrojs/node@^7`, `@astrojs/netlify`,
  `@astrojs/vercel`, `@astrojs/tailwind`, `posthog-js`, `zod`.
- **Workspace deps:** *none* (standalone).
- **Key scripts:** `pnpm --filter @kvads/site dev`, `pnpm --filter @kvads/site lint`.

---

## Shared NestJS modules

Переиспользуемые NestJS-модули в `modules/`. Импортируются в сервисы через
`@kvads/<name>-module`. Сборка: `nest build` → `dist/`. Каждый модуль — это
`@Module()`-декоратор + провайдер клиента к внешнему сервису.

| # | Package | Path | Назначение / Purpose |
|---|---------|------|----------------------|
| 1 | `@kvads/common-module` | `modules/common-module/` | Общие утилиты NestJS, поддержка микросервисов, glob-loader |
| 2 | `@kvads/edgedb-module` | `modules/edgedb-module/` | *Placeholder*, без `package.json` (см. заметку ниже) |
| 3 | `@kvads/gel-module` | `modules/gel-module/` | Gel client singleton (ORM `gel` v2.2+) |
| 4 | `@kvads/logger-module` | `modules/logger-module/` | Winston + Elasticsearch/Logstash транспорты, Sentry-интеграция |
| 5 | `@kvads/minio-client-module` | `modules/minio-client-module/` | MinIO/S3 client (через `nestjs-minio-client` + `minio`) |
| 6 | `@kvads/novu-module` | `modules/novu-module/` | Novu notification service (`@novu/node`) |
| 7 | `@kvads/pexels-module` | `modules/pexels-module/` | Pexels API + Redis-кеш (через `cache-manager-redis-yet`) |
| 8 | `@kvads/posthog-module` | `modules/posthog-module/` | PostHog analytics (`posthog-node`) |
| 9 | `@kvads/sentry-module` | `modules/sentry-module/` | Sentry error tracking (`@sentry/nestjs`, `@sentry/node`) |
| 10 | `@kvads/tgstat-module` | `modules/tgstat-module/` | Telegram statistics API (axios) |
| 11 | `@kvads/yandex-kassa-module` | `modules/yandex-kassa-module/` | Yandex Kassa payment integration (axios) |

### Детали по каждому модулю

#### `@kvads/common-module`

- **Path:** `modules/common-module/`
- **Purpose:** Базовые утилиты для NestJS-микросервисов: `glob`-загрузчик proto-файлов,
  помощники для gRPC-клиентов, `package-json-from-dist` для runtime-интроспекции.
- **Workspace deps:** `@kvads/proto`.
- **External deps:** `@nestjs/common`, `@nestjs/microservices`, `glob`, `rxjs`.

#### `@kvads/edgedb-module` — *placeholder*

- **Path:** `modules/edgedb-module/`
- **Purpose:** Каталог существует и подхватывается `pnpm-workspace.yaml` (`modules/**/*`),
  но **не содержит `package.json` или исходного кода** — только `node_modules/`.
  Функциональность Gel-клиента полностью покрыта `@kvads/gel-module`. Каталог
  зарезервирован для возможного будущего переименования/разделения. **Не импортировать.**

#### `@kvads/gel-module`

- **Path:** `modules/gel-module/`
- **Purpose:** Единая точка подключения к Gel (EdgeDB). Экспортирует `GelService`
  для DI. Все backend-сервисы, работающие с Gel, импортируют этот модуль.
- **External deps:** `gel@^2.2.0`, `@nestjs/common`, `glob`, `package-json-from-dist`.
- **Docs:** см. `docs/ARCHITECTURE.md` §3 "Data Layer (Gel)".

#### `@kvads/logger-module`

- **Path:** `modules/logger-module/`
- **Purpose:** Централизованное логирование через Winston с поддержкой
  Elasticsearch (`winston-elasticsearch`) и Logstash (`winston3-logstash-transport`)
  транспортов. Дополнительно интегрирован с Sentry через `@sentry/node`.
- **External deps:** `winston`, `winston-elasticsearch`, `winston-transport`,
  `winston3-logstash-transport`, `logform`, `@sentry/node@^7`, `@nestjs/common`.

#### `@kvads/minio-client-module`

- **Path:** `modules/minio-client-module/`
- **Purpose:** S3-совместимое хранилище (MinIO). Обёртка над `nestjs-minio-client` +
  `minio`. Используется в `telegram-service` для медиа-файлов и в `api-gateway`
  для пользовательских аватаров.
- **External deps:** `minio@^7.1.3`, `nestjs-minio-client@^2.2.0`, `@nestjs/common`,
  `@nestjs/config`.

#### `@kvads/novu-module`

- **Path:** `modules/novu-module/`
- **Purpose:** Интеграция с Novu (notification orchestration) через `@novu/node`.
  Email / SMS / push нотификации из всех backend-сервисов.
- **External deps:** `@novu/node@^2.6.6`, `@nestjs/common`, `@nestjs/core`, `rxjs`.

#### `@kvads/pexels-module`

- **Path:** `modules/pexels-module/`
- **Purpose:** Клиент Pexels API для поиска стоковых изображений/видео.
  Кеширование ответов в Redis через `cache-manager-redis-yet` +
  `cache-manager-redis-store` (TTL настраивается).
- **External deps:** `@nestjs/cache-manager`, `cache-manager`, `cache-manager-redis-yet`,
  `cache-manager-redis-store`, `redis@^4.6.10`, `tcp-port-used`.
- **Note:** в `package.json` поле `name` указано как `server` (legacy), импорт
  остаётся через path-based resolution pnpm workspace.

#### `@kvads/posthog-module`

- **Path:** `modules/posthog-module/`
- **Purpose:** Server-side analytics (PostHog). Трекинг серверных событий
  из NestJS-сервисов через `posthog-node`. Импортируется во все backend services
  и api-gateway.
- **External deps:** `posthog-node@^5.36.5`, `@nestjs/common`, `@nestjs/core`, `rxjs`.

#### `@kvads/sentry-module`

- **Path:** `modules/sentry-module/`
- **Purpose:** Error tracking через Sentry. Инициализирует `@sentry/nestjs` SDK
  с интеграцией для NestJS, Node.js, и связью с feature-flags. Импортируется
  во все backend services.
- **External deps:** `@sentry/nestjs@^10.56.0`, `@sentry/node@^10.56.0`,
  `@nestjs/common`, `@nestjs/core`, `rxjs`.

#### `@kvads/tgstat-module`

- **Path:** `modules/tgstat-module/`
- **Purpose:** Клиент API tgstat.ru для аналитики Telegram-каналов (подписчики,
  охваты, ERR). Используется в `cms-service` для enrichment-данных публикаций.
- **External deps:** `@nestjs/axios`, `axios@^1.6.0`, `@nestjs/common`,
  `@nestjs/config`, `class-validator`, `glob`.

#### `@kvads/yandex-kassa-module`

- **Path:** `modules/yandex-kassa-module/`
- **Purpose:** Интеграция с ЮKassa (бывш. Yandex.Kassa) для приёма фиатных
  платежей. HTTP-вызовы через axios с DTO-валидацией через `class-validator`.
- **External deps:** `@nestjs/axios`, `axios@^1.10.0`, `@nestjs/common`,
  `@nestjs/config`, `class-validator`.
- **Note:** версия пакета `0.0.106` (в отличие от `0.0.1` у остальных) —
  публикуется через свой pipeline.

---

## Shared libraries

TypeScript-библиотеки общего назначения в `libs/`. Не NestJS-модули — это
кодогенерация, типы, парсинг. Используются как импорты типов и runtime-утилит.

| # | Package | Path | Назначение / Purpose |
|---|---------|------|----------------------|
| 1 | `@kvads/proto` | `libs/proto/` | Protocol Buffer + gRPC клиент/сервер (ts-proto generated) |
| 2 | `@kvads/gql` | `libs/gql/` | GraphQL клиент (Apollo Client) + graphql-codegen типы |
| 3 | `@kvads/content-parser` | `libs/content-parser/` | Парсинг контента CMS с валидацией Zod |

### `@kvads/proto`

- **Path:** `libs/proto/`
- **Purpose:** **Критический пакет.** Генерирует TypeScript из `.proto`-файлов
  через `ts-proto` + `protoc-gen-ts_proto`. Также генерирует TypeScript-интерфейсы
  из EdgeQL через `@gel/generate interfaces`. Содержит gRPC-клиенты и серверные
  контроллеры.
- **Структура:**
  ```
  libs/proto/
  ├── src/source/proto/         # .proto исходники (auth, cms, telegram, payment, billing)
  ├── src/source/edgeql/        # .esdl и .edgeql исходники
  ├── src/target/               # generated *.pb.ts + *.interfaces.ts
  └── src/source/proto/<svc>/   # auth/, cms/, telegram/, payment/, billing/
  ```
- **External deps:** `@nestjs/graphql`, `@nestjs/microservices`, `@nestjs/swagger`,
  `class-validator`, `gel`, `rxjs`, `ts-proto`, `ts-proto-descriptors`.
- **Build:** `pnpm --filter @kvads/proto build` запускает `pnpm generate` → `tsc`
  → компиляция `*.pb.js` для Node runtime. **Должен собираться первым** в
  `pnpm build:sequential`.
- **Note:** `*.pb.js` коммитится в репо (см. AGENTS.md "Auto-generated files").

### `@kvads/gql`

- **Path:** `libs/gql/`
- **Purpose:** GraphQL-клиент для frontend-приложений. На базе Apollo Client
  + graphql-codegen, который генерирует `__generated__/graphql.ts` (~1182 строки)
  и `__generated__/gql.ts` (DocumentNodes) из `apps/backend/api-gateway/src/schema.gql`.
- **Структура:**
  ```
  libs/gql/src/
  ├── api/                  # queries, mutations, типы
  ├── __generated__/        # codegen output (gitignored)
  └── client.ts             # ApolloClient singleton
  ```
- **External deps:** `@apollo/client@^3.14.0`, `@apollo/server@^5.5.1`,
  `@graphql-tools/links`, `react@^18.3.1`, `graphql`, `@graphql-codegen/*`
  (devDependencies).
- **Build:** `pnpm --filter @kvads/gql generate` запускает `graphql-codegen`,
  затем `pnpm build` → `dist/`.

### `@kvads/content-parser`

- **Path:** `libs/content-parser/`
- **Purpose:** Безопасный парсинг пользовательского контента CMS с runtime-валидацией
  через Zod-схемы. Используется в `cms-service` при обработке входящих
  публикаций для санитизации HTML/Markdown.
- **External deps:** `zod@^3.23.8` (единственная runtime-зависимость).
- **Build:** `pnpm --filter @kvads/content-parser build` → `dist/index.js`.

---

## Dependency matrix

Сводная матрица "какой сервис какие модули импортирует":

| Service ↓ / Module → | common | edgedb | gel | logger | minio | novu | pexels | posthog | sentry | tgstat | yandex-kassa |
|----------------------|:------:|:------:|:---:|:------:|:-----:|:----:|:------:|:-------:|:------:|:------:|:------------:|
| `api-gateway`        | ✓      | —      | —   | —      | ✓     | —    | —      | ✓       | ✓      | —      | —            |
| `auth-service`       | —      | —      | ✓   | —      | —     | ✓    | —      | ✓       | ✓      | —      | —            |
| `cms-service`        | ✓      | —      | ✓   | ✓      | —     | ✓    | —      | ✓       | ✓      | ✓      | —            |
| `telegram-service`   | ✓      | —      | ✓   | —      | ✓     | ✓    | —      | ✓       | ✓      | —      | —            |
| `payment-service`    | —      | —      | ✓   | —      | ✓     | ✓    | —      | ✓       | ✓      | —      | —            |
| `billing-service`    | ✓      | —      | ✓   | —      | —     | ✓    | —      | ✓       | ✓      | —      | —            |

Сводная матрица "какой сервис/приложение какие libs импортирует":

| Consumer ↓ / Lib → | proto | gql | content-parser |
|--------------------|:-----:|:---:|:--------------:|
| `api-gateway`      | ✓     | —   | —              |
| `auth-service`     | ✓     | —   | —              |
| `cms-service`      | ✓     | —   | ✓              |
| `telegram-service` | ✓     | —   | —              |
| `payment-service`  | ✓     | —   | —              |
| `billing-service`  | ✓     | —   | —              |
| `app`              | —     | ✓   | —              |
| `publications`     | —     | —   | —              |
| `site`             | —     | —   | —              |

**Правила импорта:**
- `@kvads/proto` импортируется **только** backend-сервисами и api-gateway. Frontend
  НЕ должен знать о `.proto`-типах.
- `@kvads/gql` импортируется **только** frontend-приложениями.
- `@kvads/posthog-module` и `@kvads/sentry-module` импортируются **всеми** backend
  сервисами (universal observability).
- `@kvads/gel-module` импортируется только сервисами, у которых есть `dbschema/`.

---

## How to add a package

### Backend service (new microservice)

1. Создать каталог `apps/backend/<name>-service/` со стандартной NestJS-структурой.
2. Скопировать `package.json` из существующего сервиса, заменить `name` на
   `@kvads/<name>-service` и `version: 0.0.1`.
3. Добавить новый gRPC-порт в `docs/ARCHITECTURE.md`.
4. Сгенерировать proto-файлы: добавить `src/source/proto/<svc>/*.proto` в
   `libs/proto/`, обновить скрипты `generate:proto:<svc>`.
5. Обновить `pnpm-workspace.yaml` — не требуется (паттерн `apps/**/*` уже
   подхватывает).
6. Добавить `name`, `path`, `purpose` в этот файл (`docs/PACKAGES.md`).

### Frontend app

1. Создать каталог `apps/frontend/<name>/`.
2. Скопировать `package.json` из `@kvads/app`, `name: @kvads/<name>`.
3. Добавить запись в этот файл.
4. Обновить `docs/ARCHITECTURE.md` (раздел "Frontend (Astro)").

### Shared module

1. Создать `modules/<name>-module/` с `package.json` (`name: @kvads/<name>-module`).
2. Реализовать NestJS `@Module()` + service.
3. Добавить в рабочий сервис через `imports: [<Name>Module]` в соответствующем
   `*.module.ts`.
4. Зарегистрировать в этом файле.

### Library

1. Создать `libs/<name>/` с `package.json` (`name: @kvads/<name>`).
2. Настроить `main` и `types` в `package.json`.
3. Сборка → `dist/`, потребление через `import { x } from '@kvads/<name>'`.
4. Добавить в этот файл.

**Build order** (см. `pnpm build:sequential`):
`@kvads/proto` → `@kvads/content-parser` → `@kvads/*-module` + `server` →
`@kvads/*-service`. Параллельная сборка `pnpm build` работает только инкрементально.

---

## См. также / See also

- [docs/ARCHITECTURE.md](./ARCHITECTURE.md) — полная архитектура, data flow
- [pnpm-workspace.yaml](../../pnpm-workspace.yaml) — корневой workspace config
- [AGENTS.md](../../AGENTS.md) — "Architecture" секция, "Known issues" таблица
- [CONTRIBUTING.md](../../CONTRIBUTING.md) — git workflow, branch protection
- [docs/DEPENDENCIES.md](./DEPENDENCIES.md) — процедура обновления зависимостей
- [docs/VALIDATION.md](./VALIDATION.md) — done-критерии перед коммитом
