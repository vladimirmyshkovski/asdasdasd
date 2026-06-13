# Shared NestJS Modules

> Shared модули, используемые backend сервисами. Подробнее о common-module — в [`docs/libs/COMMON.md`](../libs/COMMON.md).

---

## Full List

| Module | Package | Description |
|--------|---------|-------------|
| Common | `@kvads/common-module` | Decorators, gRPC client options, общие утилиты |
| Gel | `@kvads/gel-module` | Gel/EdgeDB client для работы с БД |
| Logger | `@kvads/logger-module` | Winston + Elasticsearch/Logstash transport |
| MinIO Client | `@kvads/minio-client-module` | MinIO/S3 объектное хранилище |
| Novu | `@kvads/novu-module` | Novu notification service |
| Pexels | `@kvads/pexels-module` | Pexels API интеграция с Redis кэшем |
| PostHog | `@kvads/posthog-module` | PostHog analytics |
| Sentry | `@kvads/sentry-module` | Sentry error tracking |
| TgStat | `@kvads/tgstat-module` | Telegram statistics API |
| Yandex Kassa | `@kvads/yandex-kassa-module` | Yandex Kassa payments |

---

## Module Details

### @kvads/gel-module
- **Path:** `modules/gel-module/`
- **Files:** `gel.module.ts`, `gel.service.ts`
- **Purpose:** Gel/EdgeDB database client module для подключения к БД из NestJS сервисов

### @kvads/novu-module
- **Path:** `modules/novu-module/`
- **Files:** `novu.module.ts`, `novu.service.ts`, `novu.interfaces.ts`
- **Dependencies:** `@novu/node` v2.6.6
- **Purpose:** Отправка уведомлений через Novu

### @kvads/posthog-module
- **Path:** `modules/posthog-module/`
- **Files:** `posthog.module.ts`, `posthog.service.ts`, `posthog.interceptor.ts`, `posthog.constants.ts`, `posthog.interfaces.ts`
- **Dependencies:** `posthog-node` v5.36.5
- **Purpose:** Аналитика и product telemetry через PostHog. Включает interceptor для автоматического трекинга событий.

### @kvads/sentry-module
- **Path:** `modules/sentry-module/`
- **Files:** `sentry.module.ts`, `sentry.init.ts`, `sentry.interfaces.ts`
- **Dependencies:** `@sentry/nestjs` v10.56.0, `@sentry/node` v10.56.0
- **Purpose:** Error tracking и мониторинг через Sentry
