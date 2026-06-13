# Architecture Patterns

## Monorepo

- **Package Manager**: pnpm workspaces
- **Structure**: apps/, modules/, libs/ under single workspace
- **Shared Dependencies**: Defined in root `package.json`

## Microservices

### NestJS Backend
- 6 NestJS services: api-gateway, auth-service, billing-service, cms-service, payment-service, telegram-service
- gRPC for inter-service communication
- Shared proto definitions via `@kvads/proto`

### Shared Modules
- common-module, sentry-module, logger-module, yandex-kassa-module, novu-module, tgstat-module, gel-module, pexels-module, posthog-module, minio-client-module

## Frontend

### Astro Multi-Framework
- React components for interactive UI
- Svelte components for simple widgets
- Shared styling via Tailwind + DaisyUI

### State Management
- nanostores for lightweight global state
- Apollo Client for GraphQL cache

## Message Queues

| Queue | Backend | Purpose |
|-------|---------|---------|
| Bull | Redis | Async jobs, scheduling |
| Kafka | telegram-service | Event streaming |
| MQTT | telegram-service | Real-time messaging |
| NATS | telegram-service | Pub/sub |

## Authentication

- Gel `ext::auth` for user authentication
- JWT for service-to-service communication
- Redis for token caching
