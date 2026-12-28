# Configuration — Переменные окружения

> Каталог всех переменных окружения (`process.env.*`), которые читает исходный код
> backend-сервисов и shared-модулей проекта. Сгенерировано из реальных файлов
> `src/common/configs/`, `src/main.ts`, `src/app.module.ts` и `*.env.example` — ничего
> не выдумано; все defaults, типы и описания взяты из исходников.
>
> Соглашение о языке: **русский** для заголовков и пояснений, **английский** для
> имён переменных, фрагментов кода и технических терминов.

---

## Содержание / Table of Contents

1. [Как читать этот документ](#1-как-читать-этот-документ)
2. [Сводная таблица переменных](#2-сводная-таблица-переменных)
3. [Общие переменные (используются в нескольких сервисах)](#3-общие-переменные-используются-в-нескольких-сервисах)
4. [Сервис: `api-gateway` (HTTP :3000)](#4-сервис-api-gateway-http-3000)
5. [Сервис: `auth-service` (gRPC :4001)](#5-сервис-auth-service-grpc-4001)
6. [Сервис: `cms-service` (gRPC :4002)](#6-сервис-cms-service-grpc-4002)
7. [Сервис: `telegram-service` (gRPC :4003)](#7-сервис-telegram-service-grpc-4003)
8. [Сервис: `payment-service` (gRPC :4004)](#8-сервис-payment-service-grpc-4004)
9. [Сервис: `billing-service` (gRPC :4005)](#9-сервис-billing-service-grpc-4005)
10. [Модуль: `@kvads/pexels-module` (конфигурация в `src/config/`)](#10-модуль-kvadspexels-module-конфигурация-в-srcconfig)
10a. [Модуль: `@kvads/proxy-client-module` (TASKS/153)](#10a-модуль-kvadsproxy-client-module-tasks153)
11. [Переменные в legacy `.env` (исторические / неактивные)](#11-переменные-в-legacy-env-исторические--неактивные)
12. [Frontend Astro-приложения (для справки)](#12-frontend-astro-приложения-для-справки)
13. [Как настроить локальный `.env`](#13-как-настроить-локальный-env)
14. [Связанные документы](#14-связанные-документы)

---

## 1. Как читать этот документ

Каждая переменная описана в формате:

| Поле | Значение |
|------|----------|
| **Имя** | Точное имя env-переменной (`UPPER_SNAKE_CASE`) |
| **Default** | Что вернёт код, если переменная не задана |
| **Required** | `yes` если код упадёт / выдаст `undefined` без значения; `no` если есть fallback |
| **Used in** | Файл(ы) где встречается `process.env.<NAME>` |
| **Description** | Семантическое назначение (что настраиваем) |
| **Example** | Типовое значение для dev / prod |

**Условные обозначения:**

- `''` (пустая строка) — код получает `''` (а не `undefined`); поведение
  считается «выключено / mock-режим»
- `(no default)` — код **не** задаёт fallback; если переменная не определена,
  выражение с `process.env.X` вернёт `undefined` (и это может быть ошибкой)
- `(hardcoded)` — значение зашито в коде; переменная окружения **не**
  переопределяет его

> ⚠️  **Где искать исходник.** Все `process.env.*` ниже найдены через
> `grep -rE "process\.env\.[A-Z_]+" apps/backend modules --include="*.ts"`. Если
> переменная попала в `*.env.example` но **не** в source — она попала в раздел
> [§ 11 Legacy](#11-переменные-в-legacy-env-исторические--неактивные).

---

## 2. Сводная таблица переменных

| Env var | Сервисы, где читается | Default | Required | Назначение |
|---------|----------------------|---------|----------|------------|
| `NODE_ENV` | все 6 + frontend | `(no default)` | no (но используется) | Среда исполнения |
| `SENTRY_DSN` | все 6 | `''` (Sentry off) | no | Sentry error tracking DSN |
| `POSTHOG_API_KEY` | все 6 | `''` | no | PostHog product analytics key |
| `POSTHOG_HOST` | все 6 | `https://us.i.posthog.com` | no | PostHog API host |
| `NOVU_API_KEY` | 5 (кроме api-gateway) | `''` | no | Novu notification API key |
| `JWT_ACCESS_SECRET` | api-gateway (test only) | `'local-test-secret'` | no | JWT secret (тестовый helper) |
| `AUTH_SERVICE_URL` | api-gateway | `localhost:4001` | no | gRPC URL auth-сервиса |
| `REDIS_HOST` | auth, billing, cms (fallback) | `localhost` | no | Redis host |
| `REDIS_PORT` | auth, billing, cms (fallback) | `6379` | no | Redis port |
| `QUEUE_HOST` | cms | `REDIS_HOST` | no | BullMQ host (override) |
| `QUEUE_PORT` | cms | `REDIS_PORT` | no | BullMQ port (override) |
| `RABBITMQ_HOST` | cms | `localhost` | no | RabbitMQ host (constants) |
| `RABBITMQ_PORT` | cms | `5672` | no | RabbitMQ port (constants) |
| `TELEGRAM_DEFAULT_API_ID` | telegram, payment, billing | `24977168` | no | Telegram MTProto api_id |
| `TELEGRAM_DEFAULT_API_HASH` | telegram, payment, billing | `'8b5aa7b9…dcf5'` | no | Telegram MTProto api_hash |
| `MESSAGE_SERVICE_HOST` | auth, cms (template literal) | `(no default)` | yes (для config) | gRPC host message-svc |
| `MESSAGE_SERVICE_PORT` | auth, cms (template literal) | `(no default)` | yes (для config) | gRPC port message-svc |
| `ETHERSCAN_API_KEY` | payment | `''` | no | Etherscan API key (wagmi) |
| `NOWPAYMENTS_API_KEY` | billing | `''` | no | NowPayments crypto-payment API |
| `BASE_URL` | api-gateway (e2e test helper) | `http://localhost:4000` | no | Base URL for e2e tests |
| `LOGGING_HOST` | modules (logger) | `(no default)` | no | Logstash UDP host |
| `LOGGING_PORT` | modules (logger) | `(no default)` | no | Logstash UDP port |
| `LOGGING_LEVEL` | modules (logger) | `'info'` | no | Log level |
| `LOGGING_NODE` | modules (logger) | `(no default)` | no | Node identifier for logs |
| `GEL_AUTH_BASE_URL` | frontend (Astro) | `(no default)` | yes (frontend) | Gel Auth server URL |
| `COOKIE_PREFIX` | frontend (Astro) | `'gel-auth-token'` | no | Cookie name prefix |
| `PUBLIC_POSTHOG_API_KEY` | frontend Astro | `''` | no | PostHog public key (browser) |
| `PUBLIC_POSTHOG_HOST` | frontend Astro | `https://us.i.posthog.com` | no | PostHog host (browser) |
| `PUBLIC_SENTRY_DSN` | frontend Astro | `''` | no | Sentry DSN; пусто = SDK не бандлится. Build-time (inlined). |
| `PUBLIC_SENTRY_RELEASE` | frontend Astro | git SHA | no | Sentry release name. Build-time. |
| `SENTRY_AUTH_TOKEN`/`SENTRY_ORG`/`SENTRY_PROJECT` | frontend Astro (build) | — | no | Source-map upload; без токена сборка идёт с предупреждением. |

> ℹ️  Переменные `MESSAGE_SERVICE_HOST` / `MESSAGE_SERVICE_PORT` формально
> *required* — они подставляются в template literal без fallback. Однако в
> текущем коде `auth-service` и `cms-service` они **не используются** (поля
> `nest.host` / `nest.port` в `Config` никуда не читаются), поэтому на
> практике их можно не задавать. Оставлены в каталоге ради полноты и как
> «известный TODO».

---

## 3. Общие переменные (используются в нескольких сервисах)

Эти переменные читаются в каждом из 6 backend-сервисов. Если их нет —
большинство модулей работают в «off-режиме» (Sentry/PostHog/Novu не
инициализируются).

### 3.1 `NODE_ENV`

| Поле | Значение |
|------|----------|
| **Default** | `(no default)` — `process.env.NODE_ENV` → `undefined` если не задана |
| **Required** | no, но используется |
| **Used in** | `*/src/main.ts`, `*/src/app.module.ts`, `*/src/*/*.logger.ts`, `apps/backend/payment-service/src/wagmi.config.ts`, `apps/backend/api-gateway/src/common/options/index.ts` |
| **Description** | Стандартная Node-переменная. Определяет среду исполнения. Используется в коде через `process.env.NODE_ENV?.startsWith('dev')` (dev-режим) и `=== 'production'` (prod-режим). |
| **Example** | `development`, `dev`, `production`, `test` |

Использование в коде:

- `if (process.env.SENTRY_DSN) { initSentry({ ..., environment: process.env.NODE_ENV }) }` — Sentry env tag
- `playground: process.env.NODE_ENV?.startsWith('dev')` — Apollo Sandbox (api-gateway)
- `chainId: process.env.NODE_ENV?.startsWith('dev') ? sepolia.id : mainnet.id` — выбор testnet/mainnet (payment)
- `if (process.env.NODE_ENV === 'production') { writeFileSync('/src/schema.gql', ...) }` — дамп GraphQL-схемы при production-бутстрапе; вне production — `pnpm --filter @kvads/api-gateway schema:generate` (api-gateway)
- `getHostByEnv()` в `api-gateway/src/common/options/index.ts` — `''` в production, `'localhost'` иначе

### 3.2 `SENTRY_DSN`

| Поле | Значение |
|------|----------|
| **Default** | `undefined` (Sentry не инициализируется) |
| **Required** | no |
| **Used in** | `*/src/main.ts` (все 6 сервисов, одинаковый паттерн) |
| **Description** | Sentry DSN. Если задана — `initSentry({ dsn, environment: NODE_ENV, tracesSampleRate: 0.1 })`. Если нет — Sentry пропускается. |
| **Example** | `https://examplePublicKey@o0.ingest.sentry.io/0` |

```ts
// Паттерн во всех 6 main.ts
if (process.env.SENTRY_DSN) {
  initSentry({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}
```

### 3.3 `POSTHOG_API_KEY`

| Поле | Значение |
|------|----------|
| **Default** | `''` (PostHog отключён) |
| **Required** | no |
| **Used in** | `*/src/app.module.ts` (все 6 сервисов) |
| **Description** | PostHog server-side API key. Передаётся в `PostHogModule.forRoot({ apiKey, host })`. Пустое значение = модуль работает в no-op режиме. |
| **Example** | `phc_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` |

### 3.4 `POSTHOG_HOST`

| Поле | Значение |
|------|----------|
| **Default** | `https://us.i.posthog.com` |
| **Required** | no |
| **Used in** | `*/src/app.module.ts` (все 6 сервисов) |
| **Description** | PostHog API host. US-инстанс по умолчанию. EU: `https://eu.i.posthog.com`. |
| **Example** | `https://us.i.posthog.com` или `https://eu.i.posthog.com` |

### 3.5 `NOVU_API_KEY`

| Поле | Значение |
|------|----------|
| **Default** | `''` |
| **Required** | no |
| **Used in** | `auth`, `cms`, `telegram`, `payment`, `billing` (НЕ api-gateway) |
| **Description** | Novu notification API key. Передаётся в `NovuModule.forRoot({ apiKey })`. Пустая строка = модуль в no-op. |
| **Example** | `abc123def456…` |

---

## 4. Сервис: `api-gateway` (HTTP :3000)

> Единственная HTTP-точка входа; gRPC-клиент ко всем остальным сервисам.

**Конфигурация загружается:** `src/main.ts` + `src/common/configs/config.ts` + `src/app.module.ts` + `src/common/options/client.options.ts`

**Порт:** `4000` (захардкожен в `main.ts` через `app.listen(4000)`);
`config.ts` содержит `nest.port: 3000` который **не используется** runtime-кодом.

### 4.1 Переменные окружения

| Env var | Default | Required | Used in | Description |
|---------|---------|----------|---------|-------------|
| `NODE_ENV` | `(no default)` | no | `main.ts`, `app.module.ts`, `common/options/index.ts` | Среда. См. § 3.1 |
| `SENTRY_DSN` | `(no Sentry)` | no | `main.ts` | Sentry DSN. См. § 3.2 |
| `POSTHOG_API_KEY` | `''` | no | `app.module.ts` | PostHog key. См. § 3.3 |
| `POSTHOG_HOST` | `https://us.i.posthog.com` | no | `app.module.ts` | PostHog host. См. § 3.4 |
| `AUTH_SERVICE_URL` | `localhost:4001` | no | `common/options/client.options.ts` | gRPC URL для auth-сервиса. Переопределяет дефолт **только** для auth-сервисов (`ACCOUNT`, `ORGANIZATION`, `TEAM`, `MEMBER`, `CUSTOM_ROLE`, `INVITATION`, `API_KEY`). |
| `BILLING_SERVICE_URL` | `localhost:4005` | no | `common/options/client.options.ts` | gRPC URL для billing-сервиса (`WALLET`, `LEDGER`, `BILLING_PLAN`, `INVOICE`). |
| `JWT_ACCESS_SECRET` | `'local-test-secret'` | no | `test/helpers/index.ts` | JWT secret — **используется только в e2e-хелпере** (не в runtime). |
| `BASE_URL` | `http://localhost:4000` | no | `test/helpers/index.ts` | Базовый URL для e2e-тестов. |

### 4.2 gRPC-адреса (хардкод в `client.options.ts`)

Все остальные gRPC-адреса захардкожены и **не** управляются env-переменными:

| gRPC service | Хардкод URL |
|--------------|-------------|
| CMS (Plan, Content, Publication, Order) | `localhost:4002` |
| Telegram (Auth, LegacyAuth, App, Bot, Channel) | `localhost:4003` |
| Payment (Invoice, Plan, Currency, Amount, Operation) | `localhost:4004` |
| Auth (Account, Organization, Team, Member, CustomRole, Invitation, ApiKey) | `process.env.AUTH_SERVICE_URL \|\| 'localhost:4001'` |
| Billing (Wallet, Ledger, Plan, Invoice) | `process.env.BILLING_SERVICE_URL \|\| 'localhost:4005'` |

### 4.3 Swagger / CORS (захардкожено в `config.ts`)

- `cors.enabled = true`
- `swagger.enabled = true`, `title = 'KVADS'`, `version = '1.0'`, `path = 'api'`
- `security.expiresIn = '1d'`, `refreshIn = '7d'`, `bcryptSaltOrRound = 10`
- HTTP body limit: `50mb` (json + urlencoded)

### 4.4 `.env.example`

```bash
# Auth
JWT_ACCESS_SECRET=fakesecret

# PostHog
POSTHOG_API_KEY=
POSTHOG_HOST=https://us.i.posthog.com

# Sentry
SENTRY_DSN=
```

> `JWT_ACCESS_SECRET` есть в `.env.example` но **не** читается в runtime-коде
> api-gateway (только в e2e-хелпере). Скорее всего, исторический артефакт —
> не критично для production.

---

## 5. Сервис: `auth-service` (gRPC :4001)

> gRPC-микросервис для аутентификации, аккаунтов, организаций, команд,
> ролей, приглашений и API-ключей.

**Конфигурация загружается:** `src/main.ts` (gRPC `0.0.0.0:4001`) +
`src/common/configs/config.ts` + `src/app.module.ts`

### 5.1 Переменные окружения

| Env var | Default | Required | Used in | Description |
|---------|---------|----------|---------|-------------|
| `NODE_ENV` | `(no default)` | no | `main.ts` | Среда. § 3.1 |
| `SENTRY_DSN` | `(no Sentry)` | no | `main.ts` | Sentry DSN. § 3.2 |
| `POSTHOG_API_KEY` | `''` | no | `app.module.ts` | § 3.3 |
| `POSTHOG_HOST` | `https://us.i.posthog.com` | no | `app.module.ts` | § 3.4 |
| `NOVU_API_KEY` | `''` | no | `app.module.ts` | § 3.5 |
| `REDIS_HOST` | `localhost` | no | `app.module.ts` (`CacheModule.registerAsync`) | Redis host для `@nestjs/cache-manager` (использует `cache-manager-redis-yet`). |
| `REDIS_PORT` | `6379` | no | `app.module.ts` | Redis port. |
| `MESSAGE_SERVICE_HOST` | `(no default)` | yes* | `common/configs/config.ts` | Поле `nest.host` в конфиге. *На практике **не читается** в runtime — `parseInt(undefined)` → `NaN`. ConfigService хранит значение, но оно не используется. |
| `MESSAGE_SERVICE_PORT` | `(no default)` | yes* | `common/configs/config.ts` | Поле `nest.port`. Аналогично — захардкожен gRPC URL `0.0.0.0:4001` в `main.ts`. |
| `TWILIO_ACCOUNT_SID` | `(no default)` | no | `common/configs/config.ts` (в **закомментированном** блоке) | Twilio SID. **Не используется** в текущем коде. |
| `TWILIO_AUTH_TOKEN` | `(no default)` | no | `common/configs/config.ts` (закомментировано) | Twilio auth token. |
| `TWILIO_PHONE_NUMBER` | `(no default)` | no | `common/configs/config.ts` (закомментировано) | Номер отправителя. |
| `SENDGRID_SENDER_EMAIL` | `(no default)` | no | `common/configs/config.ts` (закомментировано) | Email отправителя. |

> ⚠️  Все Twilio/Sendgrid переменные формально определены в `Config.interface`
> (поля `smsService`, `emailService`), но в `config.ts` они лежат в
> закомментированном блоке и **не экспортируются**. ConfigService будет
> возвращать `undefined`.

### 5.2 `.env.example`

```bash
# PostHog
POSTHOG_API_KEY=
POSTHOG_HOST=https://us.i.posthog.com

# Sentry
SENTRY_DSN=

# Novu
NOVU_API_KEY=
```

> ⚠️  `.env.example` **не** содержит `REDIS_HOST` / `REDIS_PORT`, но код в
> `app.module.ts` читает их напрямую через `configService.get('REDIS_HOST', 'localhost')`.
> Для нестандартной конфигурации Redis — задавать вручную.

---

## 6. Сервис: `cms-service` (gRPC :4002)

> gRPC-микросервис для планов публикаций, контента, публикаций и очередей
> заказов (с интеграцией BullMQ и опционально RabbitMQ).

**Конфигурация загружается:** `src/main.ts` (gRPC через `transport` и `options` из `./common`) + `src/common/configs/config.ts` + `src/common/constants/index.ts` + `src/app.module.ts`

### 6.1 Переменные окружения

| Env var | Default | Required | Used in | Description |
|---------|---------|----------|---------|-------------|
| `NODE_ENV` | `(no default)` | no | `main.ts` | Среда. § 3.1 |
| `SENTRY_DSN` | `(no Sentry)` | no | `main.ts` | Sentry DSN. § 3.2 |
| `POSTHOG_API_KEY` | `''` | no | `app.module.ts` | § 3.3 |
| `POSTHOG_HOST` | `https://us.i.posthog.com` | no | `app.module.ts` | § 3.4 |
| `NOVU_API_KEY` | `''` | no | `app.module.ts` | § 3.5 |
| `REDIS_HOST` | `undefined` (fallback в `QUEUE_HOST` ниже) | no | `app.module.ts` (`BullModule.forRootAsync`) | Redis host для BullMQ. Используется как fallback, если `QUEUE_HOST` не задан. |
| `REDIS_PORT` | `undefined` | no | `app.module.ts` | Redis port. Fallback для `QUEUE_PORT`. |
| `QUEUE_HOST` | `REDIS_HOST` | no | `app.module.ts` | BullMQ Redis host. **Приоритет** над `REDIS_HOST`. |
| `QUEUE_PORT` | `REDIS_PORT` | no | `app.module.ts` | BullMQ Redis port. |
| `RABBITMQ_HOST` | `localhost` | no | `common/constants/index.ts` | RabbitMQ host. Используется в `defaultURL` (`amqp://${RABBITMQ_HOST}:${RABBITMQ_PORT}`). |
| `RABBITMQ_PORT` | `5672` | no | `common/constants/index.ts` | RabbitMQ port. |
| `MESSAGE_SERVICE_HOST` | `(no default)` | yes* | `common/configs/config.ts` (в стиле auth) | См. § 5.1. Не используется в runtime. |
| `MESSAGE_SERVICE_PORT` | `(no default)` | yes* | `common/configs/config.ts` | См. § 5.1. |
| `TWILIO_ACCOUNT_SID` | `(no default)` | no | `common/configs/config.ts` (закомментировано) | Twilio SID. См. § 5.1. |
| `TWILIO_AUTH_TOKEN` | `(no default)` | no | (закомментировано) | Twilio auth token. |
| `TWILIO_PHONE_NUMBER` | `(no default)` | no | (закомментировано) | Номер отправителя. |
| `SENDGRID_SENDER_EMAIL` | `(no default)` | no | (закомментировано) | Email отправителя. |

### 6.2 Особенности

- BullMQ Redis host/port читаются через `configService.get('QUEUE_HOST') || configService.get('REDIS_HOST')` — `QUEUE_*` имеет приоритет
- RabbitMQ адрес собирается в `cms-service/src/common/constants/index.ts` через `amqp://${RABBITMQ_HOST}:${RABBITMQ_PORT}`
- `ScheduleModule.forRoot()` — планировщик `@nestjs/schedule` (cron), без env-настроек

### 6.3 `.env.example`

Идентичен auth/cms/telegram — см. § 5.2.

---

## 7. Сервис: `telegram-service` (gRPC :4003)

> gRPC-микросервис для Telegram MTProto (apps, channels, bots, auth,
> legacy auth, posts). Использует библиотеку `telegram` (GramJS).

**Конфигурация загружается:** `src/main.ts` (gRPC `0.0.0.0:4003`) +
`src/common/configs/config.ts` + `src/app.module.ts`

### 7.1 Переменные окружения

| Env var | Default | Required | Used in | Description |
|---------|---------|----------|---------|-------------|
| `NODE_ENV` | `(no default)` | no | `main.ts` | Среда. § 3.1 |
| `SENTRY_DSN` | `(no Sentry)` | no | `main.ts` | Sentry DSN. § 3.2 |
| `POSTHOG_API_KEY` | `''` | no | `app.module.ts` | § 3.3 |
| `POSTHOG_HOST` | `https://us.i.posthog.com` | no | `app.module.ts` | § 3.4 |
| `NOVU_API_KEY` | `''` | no | `app.module.ts` | § 3.5 |
| `TELEGRAM_DEFAULT_API_ID` | `24977168` | no | `common/configs/config.ts` | Telegram MTProto `apiId`. **Dev-default** (открытый ключ my.telegram.org). |
| `TELEGRAM_DEFAULT_API_HASH` | `'8b5aa7b901c8ed3f23c0f1025d77dcf5'` | no | `common/configs/config.ts` | Telegram MTProto `apiHash`. **Dev-default**. |
| `TELEGRAM_USE_PROXY` | `false` | no | `app.module.ts`, `consumer/auth.consumer.ts` | **TASKS/153.** Включает маршрутизацию GramJS-соединений через `@kvads/proxy-client-module`. `false` (default) — поведение unchanged (direct connect, бан-риск на VPS). `true` — каждый `auth.sendCode` flow аллоцирует SOCKS5 proxy-slot. Требует `ASOCKS_API_KEY` или `IPROYAL_API_KEY`. |
| `ASOCKS_API_KEY` | `''` | no (yes при `TELEGRAM_USE_PROXY=true`) | `@kvads/proxy-client-module` (через `asocksConfig`) | API-ключ провайдера ASocks (residential + mobile). § 10a. |
| `ASOCKS_BASE_URL` | `https://api.asocks.com/v2` | no | `@kvads/proxy-client-module` | ASocks API base URL. |
| `IPROYAL_API_KEY` | `''` | no (yes при `TELEGRAM_USE_PROXY=true`) | `@kvads/proxy-client-module` (через `iproyalConfig`) | API-ключ провайдера IPRoyal (residential + ISP). § 10a. |
| `IPROYAL_BASE_URL` | `https://api.iproyal.com/v1` | no | `@kvads/proxy-client-module` | IPRoyal API base URL. |

### 7.2 Хардкод (не управляется env)

- gRPC URL: `0.0.0.0:4003` (`main.ts`)
- gRPC protoPath: 5 файлов из `node_modules/@kvads/proto/src/source/proto/telegram/` (`main.ts`)
- `telegramService.session` и `telegramService.stringSession` — **захардкоженная StringSession** (для dev-аккаунта). `StringSession` импортируется из `telegram/sessions`
- `telegramService.options.connectionRetries = 5` — ретраи подключения
- `BullModule.forRoot({ redis: { host: 'localhost', port: 6379 } })` — Redis
  **жёстко** зашит в `app.module.ts`, **env-переменные не читаются**
  (отличие от `auth-service`, где Redis конфигурируется)

### 7.3 `.env.example`

```bash
# PostHog
POSTHOG_API_KEY=
POSTHOG_HOST=https://us.i.posthog.com

# Sentry
SENTRY_DSN=

# Novu
NOVU_API_KEY=
```

> ⚠️  В `.env.example` **нет** `TELEGRAM_DEFAULT_API_ID` / `TELEGRAM_DEFAULT_API_HASH`,
> хотя код их читает. Для production обязательно задать свои
> `apiId`/`apiHash` от <https://my.telegram.org>.

---

## 8. Сервис: `payment-service` (gRPC :4004)

> gRPC-микросервис для платёжных планов, инвойсов, валют, amounts,
> операций и EVM-шлюза (wagmi/viem). WIP — см. AGENTS.md known issues.

**Конфигурация загружается:** `src/main.ts` + `src/common/configs/config.ts` +
`src/common/configs/{cache,redis}.config.ts` + `src/app.module.ts` +
`src/wagmi.config.ts`

### 8.1 Переменные окружения

| Env var | Default | Required | Used in | Description |
|---------|---------|----------|---------|-------------|
| `NODE_ENV` | `(no default)` | no | `main.ts`, `wagmi.config.ts` | Среда. § 3.1. **Используется** в `wagmi.config.ts` для выбора сети: `process.env.NODE_ENV?.startsWith('dev') ? sepolia.id : mainnet.id`. |
| `SENTRY_DSN` | `(no Sentry)` | no | `main.ts` | Sentry DSN. § 3.2 |
| `POSTHOG_API_KEY` | `''` | no | `app.module.ts` | § 3.3 |
| `POSTHOG_HOST` | `https://us.i.posthog.com` | no | `app.module.ts` | § 3.4 |
| `NOVU_API_KEY` | `''` | no | `app.module.ts` | § 3.5 |
| `TELEGRAM_DEFAULT_API_ID` | `24977168` | no | `common/configs/config.ts` | Telegram apiId (используется в конфиге, см. § 7.1). |
| `TELEGRAM_DEFAULT_API_HASH` | `'8b5aa7b9…dcf5'` | no | `common/configs/config.ts` | Telegram apiHash. |
| `ETHERSCAN_API_KEY` | `''` | no | `wagmi.config.ts` | Etherscan API key для `@wagmi/cli/plugins/etherscan` (verify-контракты). Без ключа — генерация контрактов падает или пропускается. |

### 8.2 Хардкод

- gRPC URL: `0.0.0.0:4004`
- gRPC package: `'payment'`
- 5 protoPath файлов: `payment/{invoice,plan,operation,currency,amount}.proto`
- `BullModule.forRoot({ redis: { host: 'localhost', port: 6379 } })` — Redis жёстко зашит
- `gateway/gateway.config.ts`: `chains: [mainnet, sepolia]`, оба `http()` транспорта — нет env-конфига RPC-эндпоинтов
- `redis.url = 'redis://localhost:6379'`, `cache.ttl = 1000`, `cache.max = 1000` в `common/configs/config.ts` (вложенные в `config.redis()` и `config.cache()` factory)

> ⚠️  `cache.config.ts` экспортирует другой default — `ttl: 5, max: 10`
> (см. `common/configs/cache.config.ts`); а в `config.ts` — `ttl: 1000, max: 1000`.
> **Рассинхрон** — какой из них применяется, зависит от того, что импортируется.

### 8.3 `.env.example`

Идентичен другим — см. § 5.2.

> Сервис помечен как WIP в AGENTS.md known issues: `payment-service build
> fails` — пропускать через `|| true` или `--filter` при
> `pnpm build:sequential`.

---

## 9. Сервис: `billing-service` (gRPC :4005)

> gRPC-микросервис для биллинга: wallets, ledger, plans, invoices + интеграция
> с NowPayments (crypto). WIP — см. AGENTS.md known issues.

**Конфигурация загружается:** `src/main.ts` (gRPC `0.0.0.0:4005`) +
`src/common/configs/config.ts` + `src/app.module.ts` +
`src/nowpayments/nowpayments.service.ts`

### 9.1 Переменные окружения

| Env var | Default | Required | Used in | Description |
|---------|---------|----------|---------|-------------|
| `NODE_ENV` | `(no default)` | no | `main.ts` | Среда. § 3.1 |
| `SENTRY_DSN` | `(no Sentry)` | no | `main.ts` | Sentry DSN. § 3.2 |
| `POSTHOG_API_KEY` | `''` | no | `app.module.ts` | § 3.3 |
| `POSTHOG_HOST` | `https://us.i.posthog.com` | no | `app.module.ts` | § 3.4 |
| `NOVU_API_KEY` | `''` | no | `app.module.ts` | § 3.5 |
| `REDIS_HOST` | `localhost` | no | `app.module.ts` (`BullModule.forRoot`) | Redis host для BullMQ. **Реально читается** (в отличие от `telegram-service`/`payment-service`). |
| `REDIS_PORT` | `6379` | no | `app.module.ts` | Redis port. |
| `TELEGRAM_DEFAULT_API_ID` | `24977168` | no | `common/configs/config.ts` | Telegram apiId (используется в конфиге, см. § 7.1). |
| `TELEGRAM_DEFAULT_API_HASH` | `'8b5aa7b9…dcf5'` | no | `common/configs/config.ts` | Telegram apiHash. |
| `NOWPAYMENTS_API_KEY` | `''` | no | `nowpayments/nowpayments.service.ts` | NowPayments API key. **Пустое значение = mock-режим**: `createPaymentInvoice` вернёт `id: 'mock_<timestamp>'`, `getPaymentStatus` вернёт `status: 'mock_status'`. |

### 9.2 Хардкод

- gRPC URL: `0.0.0.0:4005`
- gRPC package: `'billing'`
- 4 protoPath: `billing/{wallet,ledger,plan,invoice}.proto`
- `nowpayments.baseUrl = 'https://api.nowpayments.io/v1'` — захардкожен, **env не управляет**
- `verifyWebhookSignature()` — TODO: `NOWPAYMENTS_WEBHOOK_SECRET` (ещё не имплементировано)
- `GelModule.register({ database: 'billing' })` — имя Gel-базы захардкожено

### 9.3 `.env.example`

Идентичен другим — см. § 5.2.

---

## 10. Модуль: `@kvads/pexels-module` (конфигурация в `src/config/`)

> Единственный shared-модуль, у которого **есть** директория `src/config/`
> с типизированной конфигурацией. Остальные модули (`gel-module`,
> `sentry-module`, `novu-module`, `minio-client-module`, `posthog-module`,
> `logger-module`, `tgstat-module`, `yandex-kassa-module`,
> `common-module`) конфигурируются через `.forRoot()`/`register()` без
> выделенных файлов в `src/config/`.

**Конфиг-файлы:** `src/config/{cache,redis,pexels}.config.ts` +
`src/config/{configuration,index}.ts`

### 10.1 Переменные окружения

| Env var | Default | Required | Used in | Description |
|---------|---------|----------|---------|-------------|
| — | — | — | — | **Модуль НЕ читает `process.env`.** Все значения захардкожены в `src/config/`. |

### 10.2 Хардкод (все значения)

```ts
// modules/pexels-module/src/config/configuration.ts
export default () => ({
  redis: {
    url: 'redis://localhost:6379',     // ← хардкод
  },
  cache: {
    ttl: 5,                              // ← хардкод (секунды)
    max: 10,                             // ← хардкод
  },
  auth_token: 'a7A5NN0NDGt24x2HdyTRyFeSLNoxCyvRr70BOk1isi7CMLLouucenEQT',  // ← хардкод
});
```

> ⚠️  `auth_token` Pexels API — захардкожен в исходниках. **Известный риск
> безопасности для production**. Сейчас работает, но если токен
> revoke'нут — придётся патчить код и пересобирать модуль.
> Альтернативный путь: добавить чтение из `process.env.PEXELS_AUTH_TOKEN` в
> `configuration.ts`.

### 10.3 Конфигурация Pexels-модуля

- `PexelsConfig` (interface) экспортируется из `src/config/configuration.interface.ts`
- Используется в `PexelsModule.forRoot({ config })` через DI
- `PexelsController` принимает `PexelsRequestDto` (с `AmountConstraint`)
- Опционально: `cache-manager-redis-yet` (если `redis.url` задан) или
  in-memory `createCache()` fallback (см. `docs/modules/MODULES.md` для деталей)

---

## 10a. Модуль: `@kvads/proxy-client-module` (TASKS/153)

> NestJS dynamic module для аллокации residential/mobile/ISP proxy через
> Strategy Pattern. Используется в `telegram-service` для GramJS MTProto
> коннектов (без прокси VPS-датацентр IP получает бан от Telegram).

**Конфигурация загружается:** `modules/proxy-client-module/src/config/{asocks,iproyal,redis}.config.ts` +
`telegram-service/src/app.module.ts` (через `ProxyClientModule.register([asocksConfig, iproyalConfig, redisConfig])`)

### 10a.1 Переменные окружения

| Env var | Default | Required | Used in | Description |
|---------|---------|----------|---------|-------------|
| `ASOCKS_API_KEY` | `''` | yes (если `TELEGRAM_USE_PROXY=true`) | `config/asocks.config.ts` | ASocks API key. Header `X-API-Key`. Без ключа провайдер soft-fail (warn + disable, throw `ProviderError` на use). |
| `ASOCKS_BASE_URL` | `https://api.asocks.com/v2` | no | `config/asocks.config.ts` | ASocks API base URL. |
| `IPROYAL_API_KEY` | `''` | yes (если `TELEGRAM_USE_PROXY=true`) | `config/iproyal.config.ts` | IPRoyal API key. Header `Authorization: Bearer`. |
| `IPROYAL_BASE_URL` | `https://api.iproyal.com/v1` | no | `config/iproyal.config.ts` | IPRoyal API base URL. |
| `REDIS_HOST` | `localhost` | no | `config/redis.config.ts` | Redis host для `ProxySlotStorage` (TTL-based). |
| `REDIS_PORT` | `6379` | no | `config/redis.config.ts` | Redis port. |
| `REDIS_PASSWORD` | `(no default)` | no | `config/redis.config.ts` | Redis AUTH password (если Redis под ACL). |

### 10a.2 Soft-fail поведение (TASKS/153)

- Приложение может импортировать `ProxyClientModule` **без** заполненных ключей —
  провайдеры (`ASocksProvider`, `IPRoyalProvider`) логируют warning и помечают
  себя как disabled в конструкторе
- `allocateSlot()` / `getTrafficStats()` / `rotateIp()` бросают `ProviderError` если
  вызваны на unconfigured provider
- `releaseSlot()` — no-op если провайдер disabled (Redis TTL сам почистит slot)

### 10a.3 Использование в `telegram-service`

```ts
// app.module.ts
const useProxy = process.env.TELEGRAM_USE_PROXY === 'true';
const proxyImports = useProxy
  ? [ProxyClientModule.register([asocksConfig, iproyalConfig, redisConfig])]
  : [];
```

```ts
// auth/provider/client.provider.ts
@Injectable()
export class TelegramAuthenticationClientProvider {
  constructor(
    private readonly parser: TelegramAppClientParser,
    @Optional() private readonly proxyClient?: ProxyClientService,
  ) {}

  async getSessionWithProxy(params: {
    organizationId: string;
    /* ... */
  }): Promise<{ session: string; proxySlotId?: string }> {
    if (!this.proxyClient) {
      return this.getSession(params); // fallback без proxy
    }
    const slot = await this.proxyClient.allocateProxy({
      organizationId: params.organizationId,
      countryCode: params.countryCode ?? 'US',
      proxySubType: ProxySubType.Mobile,
      stickyDurationMinutes: 30,
    });
    // ... new TelegramClient({ proxy: { ip, port, username, password, socksType: 5 } })
  }
}
```

---

## 11. Переменные в legacy `.env` (исторические / неактивные)

> Эти переменные **встречаются** в `apps/backend/*/.env` файлах (не в
> `.env.example`), но **не читаются** текущим исходным кодом. Сохранены для
> трассировки при миграциях / git blame.

### 11.1 Из `apps/backend/{auth,telegram,payment,billing}-service/.env`

| Env var | Где встречается | Статус |
|---------|-----------------|--------|
| `POSTGRES_USER` | `.env` (все 4) | Не читается — миграция с Prisma на Gel |
| `POSTGRES_PASSWORD` | `.env` | То же |
| `POSTGRES_DB` | `.env` | То же |
| `DATABASE_URL` | `.env` | Prisma connection string, не используется |
| `JWT_ACCESS_SECRET` | `.env` (telegram/payment/billing) | Используется только в `api-gateway/test/helpers/index.ts` |
| `SMTP_HOST` | `.env` | Twilio/SMTP — код в закомментированном блоке |
| `SMTP_PORT` | `.env` | То же |
| `SMTP_USER` | `.env` | То же |
| `SMTP_PASSWORD` | `.env` | То же |
| `SENDGRID_SENDER_EMAIL` | `.env` + закомментированный код | См. § 5.1 |
| `JSON_RPC_HOST` | `.env` | Хардкод RPC URL, см. `gateway/gateway.config.ts` |
| `CONTRACT_ADDRESS` | `.env` | Хардкод в `wagmi.config.ts` (`EnsRegistry` address) |
| `PRIVATE_KEY` | `.env` | **Никогда** не должен попасть в source — захардкожен для dev в wagmi |
| `TWILIO_ACCOUNT_SID` | `.env` | См. § 5.1 |
| `TWILIO_AUTH_TOKEN` | `.env` | См. § 5.1 |
| `TWILIO_PHONE_NUMBER` | `.env` | См. § 5.1 |
| `MINIO_ENDPOINT` | `.env` | MinIO endpoint для `api-gateway`/`telegram-service` (default `127.0.0.1`) |
| `MINIO_PORT` | `.env` | MinIO port (default `9000`) |
| `MINIO_PROTOCOL` | `.env` | Не читается backend-модулем (используется `MINIO_USE_SSL`) |
| `MINIO_USE_SSL` | `.env` | `true`/`false`, default `false`; иное значение — fail-fast на старте |
| `MINIO_ROOT_USER` | `.env` | Root-пользователь контейнера MinIO (dev compose) |
| `MINIO_ROOT_PASSWORD` | `.env` | Root-пароль контейнера MinIO (dev compose) |
| `MINIO_ACCESS_KEY` | `.env` | **Обязателен** для `MinioClientModule` (fail-fast при отсутствии) |
| `MINIO_SECRET_KEY` | `.env` | **Обязателен** для `MinioClientModule` (fail-fast при отсутствии) |
| `MINIO_BUCKET_NAME` | `.env` | Allowlist бакета для `MediaService` (default `bucket`) |
| `MINIO_PRESIGNED_TTL_SECONDS` | `.env` | TTL presigned URL в секундах, 60..900 (default `300`, fail-fast при некорректном значении) |
| `SERVICE_NAME` | `.env` | Хардкод `MinioClientService` — не читается |
| `USER_SERVICE_HOST` | `.env` | Не читается |
| `USER_SERVICE_PORT` | `.env` | Не читается |
| `PASSWORD_SERVICE_HOST` | `.env` | Не читается |
| `PASSWORD_SERVICE_PORT` | `.env` | Не читается |
| `MINIO_CLIENT_SERVICE_HOST` | `.env` | Не читается |
| `MINIO_CLIENT_SERVICE_PORT` | `.env` | Не читается |
| `CONTRACT_SERVICE_HOST` | `.env` | Не читается |
| `CONTRACT_SERVICE_PORT` | `.env` | Не читается |

### 11.2 Из `modules/tgstat-module/.env`

| Env var | Статус |
|---------|--------|
| `RABBITMQ_HOST`, `RABBITMQ_PORT` | Дубликат — `cms-service` имеет свой |
| `PROTO_BASE_PATH` | Не читается (путь к proto собирается через `__dirname`/`join`) |
| `GITLAB_AUTH_TOKEN` | Не читается |
| `SERVICE_NAME = MessageService` | Не читается |
| `MESSAGE_SERVICE_HOST`, `MESSAGE_SERVICE_PORT` | **Дубликат** — auth/cms используют те же имена |
| `SMTP_*`, `SENDGRID_SENDER_EMAIL`, `TWILIO_*` | Те же, что в § 11.1 |
| `PASSWORD_SERVICE_*`, `USER_SERVICE_*` | Те же, что в § 11.1 |

> Все legacy `.env` файлы — **артефакты Prisma-эры** проекта. После
> миграции на Gel они остались в репозитории как reference для
> git-blame / history search, но в `source` ни одна из этих переменных
> не читается.

---

## 12. Frontend Astro-приложения (для справки)

> Согласно правилам задачи, основной scope — backend, но frontend тоже
> читает env-переменные. Краткая сводка для полноты.

### 12.1 `@kvads/app` (основной Astro SSR)

| Env var | Default | Required | Used in | Description |
|---------|---------|----------|---------|-------------|
| `GEL_AUTH_BASE_URL` | `(no default)` | yes | `src/middleware.ts`, `src/utils/cookies.ts` | URL Gel Auth сервера для PKCE flow. |
| `COOKIE_PREFIX` | `'gel-auth-token'` | no | `src/utils/cookies.ts` | Префикс имён auth-cookie. |
| `PUBLIC_POSTHOG_API_KEY` | `''` | no | `src/utils/posthog.ts` | PostHog public key (для browser SDK, должен начинаться с `PUBLIC_` для Astro). |
| `PUBLIC_POSTHOG_HOST` | `https://us.i.posthog.com` | no | `src/utils/posthog.ts` | PostHog host (browser). |
| `PUBLIC_SENTRY_DSN` | `''` | no | `astro.config.mts` | Sentry DSN (build-time); пусто = SDK не бандлится. |
| `PUBLIC_SENTRY_RELEASE` | git SHA | no | `astro.config.mts` | Sentry release (build-time). |

`.env.example`:

```bash
# PostHog
PUBLIC_POSTHOG_API_KEY=
PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

> Замечание: в `apps/frontend/app/src/middleware.ts` (PKCE flow) и
> `src/utils/cookies.ts` есть конфликт имён cookie: `gel-pkce-verifier`
> (middleware) vs `edgedb-pkce-verifier` (signin/callback). Это
> **известный tech-debt** — отмечено в `docs/frontend/APP.md`.

### 12.2 `@kvads/site` (маркетинговый сайт Astro SSR)

| Env var | Default | Required | Description |
|---------|---------|----------|-------------|
| `PUBLIC_POSTHOG_API_KEY` | `''` | no | PostHog public key |
| `PUBLIC_POSTHOG_HOST` | `https://us.i.posthog.com` | no | PostHog host |
| `PUBLIC_SENTRY_DSN` | `''` | no | Sentry DSN (build-time); пусто = SDK не бандлится |
| `PUBLIC_SENTRY_RELEASE` | git SHA | no | Sentry release (build-time) |

`.env.example` идентичен § 12.1.

### 12.3 `@kvads/publications` (Astro SSR)

- `.env` файл присутствует, но `.env.example` отсутствует
- Использует те же `PUBLIC_POSTHOG_*` env-переменные (по аналогии с § 12.1)
- Содержит хардкод `http://localhost:4322` в 7+ компонентах (см. `docs/frontend/PUBLICATIONS.md`)

---

## 13. Как настроить локальный `.env`

### 13.1 Минимальный dev-набор

```bash
# Копируем example для каждого сервиса
for svc in api-gateway auth-service cms-service telegram-service payment-service billing-service; do
  cp "apps/backend/${svc}/.env.example" "apps/backend/${svc}/.env"
done

# (опционально) для модулей, если есть
cp modules/pexels-module/.env.example modules/pexels-module/.env 2>/dev/null || true
```

### 13.2 Production-ready набор

```bash
# api-gateway/.env
SENTRY_DSN=https://xxx@sentry.io/123
POSTHOG_API_KEY=phc_xxx
POSTHOG_HOST=https://eu.i.posthog.com
AUTH_SERVICE_URL=auth.internal:4001

# auth-service/.env
SENTRY_DSN=https://xxx@sentry.io/123
POSTHOG_API_KEY=phc_xxx
POSTHOG_HOST=https://eu.i.posthog.com
NOVU_API_KEY=novu_xxx
REDIS_HOST=redis.internal
REDIS_PORT=6379

# cms-service/.env
SENTRY_DSN=https://xxx@sentry.io/123
POSTHOG_API_KEY=phc_xxx
POSTHOG_HOST=https://eu.i.posthog.com
NOVU_API_KEY=novu_xxx
QUEUE_HOST=redis.internal
QUEUE_PORT=6379
RABBITMQ_HOST=rabbit.internal
RABBITMQ_PORT=5672

# telegram-service/.env
SENTRY_DSN=https://xxx@sentry.io/123
POSTHOG_API_KEY=phc_xxx
POSTHOG_HOST=https://eu.i.posthog.com
NOVU_API_KEY=novu_xxx
TELEGRAM_DEFAULT_API_ID=<your_api_id>
TELEGRAM_DEFAULT_API_HASH=<your_api_hash>

# payment-service/.env
SENTRY_DSN=https://xxx@sentry.io/123
POSTHOG_API_KEY=phc_xxx
POSTHOG_HOST=https://eu.i.posthog.com
NOVU_API_KEY=novu_xxx
TELEGRAM_DEFAULT_API_ID=<your_api_id>
TELEGRAM_DEFAULT_API_HASH=<your_api_hash>
ETHERSCAN_API_KEY=<your_etherscan_key>

# billing-service/.env
SENTRY_DSN=https://xxx@sentry.io/123
POSTHOG_API_KEY=phc_xxx
POSTHOG_HOST=https://eu.i.posthog.com
NOVU_API_KEY=novu_xxx
REDIS_HOST=redis.internal
REDIS_PORT=6379
TELEGRAM_DEFAULT_API_ID=<your_api_id>
TELEGRAM_DEFAULT_API_HASH=<your_api_hash>
NOWPAYMENTS_API_KEY=<your_nowpayments_key>
```

### 13.3 Валидация

После задания `.env` проверить, что `process.env.*` резолвятся:

```bash
# В корне проекта
node -e "
['NODE_ENV', 'SENTRY_DSN', 'POSTHOG_API_KEY', 'POSTHOG_HOST', 'NOVU_API_KEY',
 'REDIS_HOST', 'REDIS_PORT', 'AUTH_SERVICE_URL', 'RABBITMQ_HOST',
 'TELEGRAM_DEFAULT_API_ID', 'ETHERSCAN_API_KEY', 'NOWPAYMENTS_API_KEY'
].forEach(k => {
  const v = process.env[k] ?? '(unset)';
  console.log(k.padEnd(28), '=', v.length > 60 ? v.slice(0, 60) + '…' : v);
});
"
```

> ⚠️  Не коммитьте `.env` файлы в git — это требование `.gitignore` и
> security-политик. Используйте только `.env.example` для шаблона.

---

## 14. Связанные документы

| Документ | Назначение |
|----------|------------|
| [`docs/INDEX.md`](./INDEX.md) | Главная навигация по docs/ |
| [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md) | Архитектура, data flow, gRPC-маршрутизация |
| [`docs/PACKAGES.md`](./PACKAGES.md) | Каталог всех 23 workspace-пакетов |
| [`docs/modules/MODULES.md`](./modules/MODULES.md) | Детали каждого shared-модуля (включая `pexels-module` § 10) |
| [`docs/services/SERVICES.md`](./services/SERVICES.md) | Обзор всех 6 backend-сервисов |
| [`docs/services/AUTH.md`](./services/AUTH.md) | Auth Service deep-dive |
| [`docs/services/CMS.md`](./services/CMS.md) | CMS Service deep-dive |
| [`docs/services/TELEGRAM.md`](./services/TELEGRAM.md) | Telegram Service deep-dive |
| [`docs/services/PAYMENT.md`](./services/PAYMENT.md) | Payment Service deep-dive |
| [`docs/services/BILLING.md`](./services/BILLING.md) | Billing Service deep-dive |
| [`docs/ONBOARDING.md`](./ONBOARDING.md) | Онбординг: как развернуть локально |
| [`docs/VALIDATION.md`](./VALIDATION.md) | Pre/post-task чеклисты |
| [`docs/DEPENDENCIES.md`](./DEPENDENCIES.md) | Зависимости workspace |
| [`docs/AGENT_RULES.md`](./AGENT_RULES.md) | Правила для AI-агентов (включая «не выдумывать env vars») |
| [`AGENTS.md`](../AGENTS.md) | Базовые правила проекта |
| [`CONTRIBUTING.md`](../CONTRIBUTING.md) | Git workflow |

---

## История / Changelog

| Дата | Что изменилось |
|------|----------------|
| 2026-06-20 | Первая версия: каталог 27 уникальных env-переменных из 6 backend-сервисов + 1 shared-модуль (`pexels-module`). Сгенерировано автоматически из `grep -rE "process\.env\.[A-Z_]+" apps/backend modules --include="*.ts"` + ручного чтения `src/main.ts`, `src/app.module.ts`, `src/common/configs/*`, `src/common/options/*`, `*.env.example`. |
