# API

## GraphQL (api-gateway)

Main API entry point via Apollo Server at `api-gateway`.

**Features:**
- Schema stitching
- JWT authentication
- tRPC integration
- Swagger documentation

## gRPC (Backend Services)

Services communicate via gRPC using Protocol Buffers.

### Proto Definitions
`libs/proto/` - Shared proto files for all services

| Service | Proto Package |
|---------|---------------|
| auth | `auth.v1` |
| cms | `cms.v1` |
| telegram | `telegram.v1` |
| payment | `payment.v1` |

### Service-to-Service Communication
- api-gateway → auth-service, cms-service, telegram-service, payment-service
- All services use shared `@kvads/proto` library

## REST (Additional)

### tRPC
Integrated in api-gateway for certain operations.

### Swagger/OpenAPI
Available at `api-gateway` for REST API documentation.

---

## Frontend API

### Apollo Client
`libs/gql` package provides typed GraphQL client for frontend apps.

### Content API
`libs/content-parser` for parsing content with Zod schemas.
