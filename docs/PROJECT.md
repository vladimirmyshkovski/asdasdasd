# Project Overview

## TypeScript Monorepo

**Package Manager:** pnpm (v9.12.0) with workspaces

## Monorepo Structure

```
/ (pnpm-workspace root)
├── apps/
│   ├── backend/          # NestJS microservices
│   └── frontend/         # Astro apps
├── modules/              # Shared NestJS modules
├── libs/                 # Shared libraries
├── tests/e2e/            # E2E tests
└── docs/                 # Documentation
```

## Backend Apps (NestJS microservices)

| Service | Port | Description |
|---------|------|-------------|
| `api-gateway` | 3001 | Main gateway with GraphQL (Apollo), gRPC, JWT auth, tRPC |
| `auth-service` | 3002 | Authentication with EdgeDB, Redis cache |
| `cms-service` | 3003 | CMS with Bull queues, scheduling |
| `telegram-service` | 3004 | Telegram bot service |
| `payment-service` | 3005 | Web3 payments (wagmi/viem) |
| `nodejs-auth-service` | - | Legacy plain NodeJS auth |
| `database` | - | EdgeDB schema/migrations |

## Frontend Apps (Astro)

| App | Port | Description |
|-----|------|-------------|
| `app` | 3000 | Main admin/CMS application |
| `publications` | - | Publication management |
| `site` | 2999 | Marketing website |

## Shared Modules

| Module | Purpose |
|--------|---------|
| `common-module` | Common NestJS utilities, microservices support |
| `edgedb-module` | EdgeDB client (gel ORM) |
| `logger-module` | Winston + Elasticsearch/Logstash |
| `minio-client-module` | MinIO/S3 client |
| `pexels-module` | Pexels API + Redis cache |
| `tgstat-module` | Telegram statistics API |
| `yandex-kassa-module` | Yandex Kassa payment |

## Shared Libraries

| Library | Purpose |
|---------|---------|
| `content-parser` | Content parsing with Zod |
| `gql` | GraphQL utilities (Apollo Client, codegen) |
| `proto` | Protocol Buffer + gRPC definitions |

## Technology Stack

### Backend
- **Framework**: NestJS (microservices architecture)
- **API**: gRPC, GraphQL (Apollo), REST (tRPC, Swagger)
- **Database**: EdgeDB (gel ORM)
- **Cache**: Redis (ioredis, cache-manager-redis-yet)
- **Queues**: Bull (Redis), Kafka, MQTT, NATS
- **Storage**: MinIO/S3
- **Blockchain**: wagmi, viem, @noble/curves

### Frontend
- **Framework**: Astro (multi-framework: React, Svelte)
- **Styling**: TailwindCSS, DaisyUI
- **State**: nanostores
- **API**: Apollo Client

### Infrastructure
- **Logging**: Winston + Elasticsearch + Logstash
- **Docker**: EdgeDB, Redis, cms-gateway, nginx
