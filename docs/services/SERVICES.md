# Backend Services

> **См. также:** `docs/PROJECT.md` для общего описания архитектуры, `docs/DATABASE.md` для схем БД, `docs/API.md` для деталей по API.

## Build Output Convention

**Правило:** ВСЕ backend-сервисы должны производить плоский `dist/main.js` — без `dist/src/`, без `dist/apps/`.

**Почему плоский dist важен:** вложенный dist ломает runtime-импорты типа `edgeql/queries`, потому что relative-пути в скомпилированном JS не совпадают с source-путями к edgeql модулям.

**Корневая причина вложенного dist:** `.ts` файл вне `./src/` попадает в компиляцию. Чин через fix import chain — НЕ добавлять build exclusions.

**Если вложенный dist появился:** root cause — `import` резолвится в `edgeql/future.ts` (приоритетнее чем `.d.ts`) → `rootDir` auto-expands. Fix: импортируй `createClient from 'gel'` напрямую, не через edgeql alias.

**Проверка:**
```bash
find dist -name "main.js" | grep "/dist/main.js$"
```

**start:prod:** `node dist/main`

---

## Overview

NestJS microservices architecture with gRPC inter-service communication. Каждый сервис — изолированный процесс со своей ответственностью. Общаются через gRPC (`@kvads/proto`).

---

## Service List (текущее состояние + планы)

| Service | Port | Status | Purpose | Database |
|---------|------|--------|---------|----------|
| `api-gateway` | 3001 | ✅ Active | Main API gateway (GraphQL, gRPC, JWT) | Gel |
| `auth-service` | 4001 | ✅ Active | Authentication, sessions | Gel + Redis |
| `cms-service` | 4002 | ✅ Active | Content management, scheduling | Gel + Bull |
| `telegram-service` | 4003 | ✅ Active | Telegram bots, channels, messages | **Gel** (НЕ MongoDB) |
| `payment-service` | 4004 | ⚠️ Partial | Blockchain payments (wagmi/viem) | Gel + Redis |
| `billing-service` | 4005 | 📅 Planned | Resource billing, plans, ledger (см. `BILLING.md`) | Gel + Redis |

> **Заметки о портах:**
> - Внешний HTTP/GQL: 3001 (api-gateway)
> - gRPC между сервисами: 4001-4004
> - Конвенция: `api-gateway` всегда на внешнем HTTP порту, остальные только внутри docker-сети

> **См. также:**
> - `docs/services/AUTH.md`
> - `docs/services/CMS.md`
> - `docs/services/TELEGRAM.md`
> - `docs/services/PAYMENT.md`
> - `docs/services/BILLING.md` (planned)

---

## Communication

- **gRPC:** все сервисы общаются через gRPC, используя общий `@kvads/proto`
- **GraphQL:** внешний API через `api-gateway` (Apollo Server)
- **REST:** дополнительные endpoints через tRPC и Swagger (в `api-gateway`)
- **BullMQ:** async задачи между сервисами (например, scheduled публикации CMS → публикация в Telegram)

---

## Shared Infrastructure

- **Redis:** cache и Bull queue backend
- **Gel:** primary database (multiple instances по одному на сервис, или один общий для auth/cms/telegram в будущем)
- **BullMQ:** очереди задач
- **PostHog:** бизнес-аналитика (billing events)
- **Prometheus + Grafana:** инженерный мониторинг

---

## Service Dependencies

```
api-gateway (внешний HTTP/GQL)
├── auth-service        (валидация токенов)
├── cms-service         (контент)
│   ├── telegram-service (публикация)
│   └── payment-service (баланс — DEPRECATED, → billing)
├── telegram-service    (отдельные gRPC-вызовы)
└── payment-service     (баланс — DEPRECATED, → billing)

billing-service (PLANNED, изолированный)
├── gRPC: api-gateway   (валидация лимитов)
├── gRPC: cms-service    (CheckAndConsumeResource)
├── gRPC: telegram-service (опционально, для task биржи)
└── НЕ общается с auth/cms/telegram напрямую через JOIN
```

---

## Service Inventory (по файлам)

| Файл | Сервис |
|------|--------|
| `docs/services/AUTH.md` | auth-service |
| `docs/services/CMS.md` | cms-service |
| `docs/services/TELEGRAM.md` | telegram-service |
| `docs/services/PAYMENT.md` | payment-service |
| `docs/services/BILLING.md` | billing-service (planned) |
| `docs/services/SERVICES.md` | этот файл (overview) |

---

## Status Definitions

- ✅ **Active** — сервис в проде, имеет код, документацию, Docker build
- ⚠️ **Partial** — сервис работает, но имеет известные проблемы (см. конкретный docs/services/X.md)
- 📅 **Planned** — только архитектурная спецификация, кода ещё нет

---

## Build & Run Convention (для всех сервисов)

```bash
# Установка зависимостей (из monorepo root)
pnpm install

# Build
pnpm --filter @kvads/<service> build
# Output: apps/backend/<service>/dist/main.js (flat)

# Dev (watch mode)
pnpm --filter @kvads/<service> start:dev
# Requires: docker compose up redis edgedb (infra/development/)

# Production
pnpm --filter @kvads/<service> --prod deploy /prod
# Or via docker compose up <service> --build
```

Все 4 Dockerfile'а идентичны (50-строчный шаблон). См. `infra/development/docker-compose.yaml`.

---

## Roadmap (services)

| Когда | Что |
|-------|-----|
| Сейчас | api-gateway, auth, cms, telegram работают; payment работает локально |
| Скоро | Создание `billing-service` на основе `docs/services/BILLING.md` |
| Позже | Миграция Order flow из `payment` → `billing` |
| Ещё позже | Стратегия для `payment-service` (удалить или оставить для крипто-задач) |
