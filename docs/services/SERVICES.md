# Backend Services

## Overview

NestJS microservices architecture with gRPC inter-service communication.

## Service List

| Service | Port | Purpose | Database |
|---------|------|---------|----------|
| `api-gateway` | 3001 | Main API gateway (GraphQL, gRPC, JWT) | Gel |
| `auth-service` | 3002 | Authentication, sessions | Gel + Redis |
| `cms-service` | 3003 | Content management, scheduling | Gel + Bull |
| `telegram-service` | 3004 | Telegram bots, channels | MongoDB + Kafka/MQTT/NATS |
| `payment-service` | 3005 | Blockchain payments | Redis + Bull |

## Communication

- **gRPC**: All services communicate via gRPC using shared `@kvads/proto`
- **GraphQL**: External API via `api-gateway` Apollo Server
- **REST**: Additional endpoints via tRPC and Swagger

## Shared Infrastructure

- **Redis**: Cache and Bull queue backend
- **Gel**: Primary database for auth and cms
- **MongoDB**: Telegram service data

## Service Dependencies

```
api-gateway
  ├── auth-service
  ├── cms-service
  ├── telegram-service
  └── payment-service
```
