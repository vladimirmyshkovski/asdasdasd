# Architecture Patterns

## Monorepo

- **Package Manager**: pnpm workspaces
- **Structure**: apps/, modules/, libs/, tests/ under single workspace
- **Shared Dependencies**: Defined in root `package.json`

## Microservices

### NestJS Backend
- 5 NestJS services + 1 legacy NodeJS service
- gRPC for inter-service communication
- Shared proto definitions via `@kvads/proto`

### Shared Modules
- Common utilities in `modules/common-module/`
- Database clients in `modules/edgedb-module/`
- Logger in `modules/logger-module/`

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

- EdgeDB `ext::auth` for user authentication
- JWT for service-to-service communication
- Redis for token caching
