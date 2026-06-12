# Project Overview

> **См. также:** `docs/ARCHITECTURE.md` для детальной архитектуры, `docs/services/SERVICES.md` для обзора микросервисов, `docs/DATABASE.md` для БД.

## TypeScript Monorepo

**Package Manager:** pnpm (v9+) with workspaces

## Monorepo Structure

```
/ (pnpm-workspace root)
├── apps/
│   ├── backend/          # NestJS microservices
│   │   ├── api-gateway/      # port 3001
│   │   ├── auth-service/     # port 4001
│   │   ├── cms-service/      # port 4002
│   │   ├── telegram-service/  # port 4003
│   │   ├── payment-service/  # port 4004
│   │   └── database/         # Gel schema/migrations
│   └── frontend/         # Astro apps
├── modules/              # Shared NestJS modules (@kvads/gel-module, etc.)
├── libs/                 # Shared libraries (@kvads/proto, @kvads/gql, @kvads/common)
├── tests/e2e/            # E2E tests
└── docs/                 # Documentation
```

## Backend Apps (NestJS microservices)

| Service | gRPC Port | HTTP | Status | Description |
|---------|-----------|------|--------|-------------|
| `api-gateway` | - | 3001 | ✅ Active | Main gateway with GraphQL (Apollo), gRPC, JWT auth, tRPC, Swagger |
| `auth-service` | 4001 | - | ✅ Active | Authentication with Gel (`ext::auth`), Redis cache |
| `cms-service` | 4002 | - | ✅ Active | CMS with Bull queues, scheduling, content versioning |
| `telegram-service` | 4003 | - | ✅ Active | Telegram bot service (Gel, **НЕ MongoDB**) |
| `payment-service` | 4004 | - | ⚠️ Partial | Web3 payments (wagmi/viem) — pre-existing build issue |
| `billing-service` | 4005 (planned) | - | 📅 Planned | Resource billing, plans, ledger (см. `docs/services/BILLING.md`) |
| `database` | - | - | ✅ Active | Gel schema/migrations shared directory |

> **Соглашение о портах:**
> - HTTP/GQL/внешний: только `api-gateway` (3001)
> - gRPC между сервисами: 4001-4005
> - Docker внутренняя сеть `grpc-net`

## Frontend Apps (Astro)

| App | Port | Description |
|-----|------|-------------|
| `app` | 4321 (docker) | Main admin/CMS application |
| `publications` | - | Publication management UI |
| `site` | 2999 (в docker) | Marketing website |

## Shared Modules

| Module | Purpose |
|--------|---------|
| `common-module` | Common NestJS utilities, microservices support, ClientProvider |
| `gel-module` | Gel client (edgedb ORM), GelService, GelModule |
| `logger-module` | Winston + Elasticsearch/Logstash (planned) |
| `minio-client-module` | MinIO/S3 client |
| `pexels-module` | Pexels API + Redis cache |
| `tgstat-module` | Telegram statistics API (tgstat.ru) |
| `yandex-kassa-module` | Yandex Kassa payment (legacy, deprecated) |

> **См. также:** `docs/libs/LIBS.md` для shared libraries.

## Shared Libraries

| Library | Purpose |
|---------|---------|
| `content-parser` | Content parsing with Zod |
| `gql` | GraphQL utilities (Apollo Client, codegen) |
| `proto` | Protocol Buffer + gRPC definitions (shared across all services) |

## Technology Stack

### Backend
- **Framework:** NestJS (microservices architecture)
- **API:** gRPC, GraphQL (Apollo), REST (tRPC, Swagger)
- **Database:** Gel (edgedb ORM) — multiple instances по одному на сервис, или shared
- **Cache:** Redis (ioredis, cache-manager-redis-yet)
- **Queues:** Bull/BullMQ (Redis), Kafka, MQTT, NATS (optional)
- **Storage:** MinIO/S3
- **Blockchain (payment-service):** wagmi (server-side), viem, @noble/curves
- **Observability:** PostHog (billing), Prometheus + Grafana

### Frontend
- **Framework:** Astro (multi-framework: React, Svelte)
- **Styling:** TailwindCSS, DaisyUI
- **State:** nanostores
- **API:** Apollo Client (GraphQL)

### Infrastructure
- **Logging:** Winston + Elasticsearch + Logstash (planned)
- **Docker:** Gel, Redis, billing-gateway, nginx, OpenTelemetry, Loki, Promtail

## Service Communication Pattern

```
api-gateway (HTTP/GQL)
  ├── gRPC → auth-service
  ├── gRPC → cms-service
  │     ├── gRPC → telegram-service
  │     └── gRPC → payment-service (DEPRECATED → billing-service)
  ├── gRPC → telegram-service
  └── gRPC → payment-service (DEPRECATED → billing-service)

billing-service (PLANNED, isolated)
  ├── gRPC ← api-gateway (validate limits)
  ├── gRPC ← cms-service (CheckAndConsumeResource)
  ├── gRPC ← telegram-service (optional, для task биржи)
  └── HTTP → NowPayments (crypto invoices)
```

**Принцип:** каждый сервис автономен. gRPC — основной протокол. HTTP только для внешних клиентов и webhooks (через api-gateway).

## Environments

| Env | Описание |
|-----|----------|
| `local` | docker-compose из `infra/development/`, все сервисы в Docker |
| `staging` | TBD |
| `production` | TBD |

## Getting Started (новый разработчик)

```bash
# 1. Клонировать репо
git clone <repo> && cd asdasdasd

# 2. Установить зависимости
pnpm install

# 3. Запустить инфраструктуру (Gel, Redis)
docker compose -f infra/development/docker-compose.yaml up -d redis edgedb

# 4. Запустить нужный сервис
pnpm --filter @kvads/auth-service start:dev
pnpm --filter @kvads/cms-service start:dev
# ... etc

# 5. Или запустить все через docker
docker compose -f infra/development/docker-compose.yaml up -d
```

> **См. также:** `AGENT_IMPLEMENTATION_GUIDE.md` для детального гайда по contribution.
