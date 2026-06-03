# API

> **См. также:** `docs/services/SERVICES.md` для обзора всех сервисов, `docs/PROJECT.md` для общей архитектуры, `docs/services/BILLING.md` для деталей billing API.

## GraphQL (api-gateway)

Main API entry point via Apollo Server at `api-gateway` (port 3001).

**Features:**
- Schema stitching
- JWT authentication (валидируется через `auth-service` по gRPC)
- tRPC integration
- Swagger documentation
- Webhook proxy (для NowPayments/Stripe)

## gRPC (Backend Services)

Сервисы общаются между собой через gRPC, используя Protocol Buffers. Все proto-определения хранятся в `libs/proto/src/source/proto/<service>/` и компилируются в TypeScript через `ts-proto`.

### Proto Definitions

`libs/proto/` — общие proto файлы для всех сервисов.

| Service | Proto Package | Path |
|---------|--------------|------|
| auth | `auth.v1` | `libs/proto/src/source/proto/auth/*.proto` |
| cms | `cms.v1` | `libs/proto/src/source/proto/cms/*.proto` |
| telegram | `telegram.v1` | `libs/proto/src/source/proto/telegram/*.proto` |
| payment | `payment.v1` | `libs/proto/src/source/proto/payment/*.proto` |
| billing (planned) | `billing.v1` | `libs/proto/src/source/proto/billing/*.proto` |

### Service-to-Service Communication

```
api-gateway
  ├── gRPC:4001 → auth-service    (валидация токенов)
  ├── gRPC:4002 → cms-service     (CRUD контента, scheduling)
  ├── gRPC:4003 → telegram-service (публикация, сообщения)
  └── gRPC:4004 → payment-service  (баланс — DEPRECATED, → billing)

billing-service (PLANNED)
  ├── gRPC ← api-gateway        (валидация лимитов)
  ├── gRPC ← cms-service         (CheckAndConsumeResource)
  └── gRPC ← telegram-service   (опционально)
```

### gRPC Services Detail

См. детальные описания API в:
- `docs/services/AUTH.md` → `getCurrentAccount`
- `docs/services/CMS.md` → ContentService, PlanService, PublicationService, PublicationActionOrderService
- `docs/services/TELEGRAM.md` → AppService, ChannelService, PostService
- `docs/services/PAYMENT.md` → PaymentOperationService, PaymentEvmInvoiceService, PaymentPlanService
- `docs/services/BILLING.md` → BillingService (planned: CheckAndConsumeResource, LockEscrowFunds, ReleaseEscrowFunds, CreateInvoice, ActivatePlan, GetWallet, GetLedger)

## REST (Additional)

### tRPC

Integrated in `api-gateway` для определённых операций, где GraphQL избыточен (простые CRUD, file uploads).

### Swagger/OpenAPI

Available at `api-gateway` для REST API документации (для внешних интеграций).

### Webhooks (входящие)

| Endpoint | Provider | Сервис |
|----------|----------|--------|
| `POST /api/v1/billing/webhook` | NowPayments | billing-service (planned) |
| `POST /api/v1/billing/webhook` | Stripe (future) | billing-service (planned) |

Все webhooks проходят через `api-gateway` (который имеет белый список IP), затем forwardятся по gRPC в `billing-service`.

## Frontend API

### Apollo Client (GraphQL)

`libs/gql` package provides typed GraphQL client для frontend apps:
- `apps/frontend/app` — admin panel
- `apps/frontend/publications` — publication management
- `apps/frontend/site` — marketing site

### Content API

`libs/content-parser` для парсинга контента с Zod schemas. Используется для:
- Валидации структуры постов/контента
- Парсинга API responses на frontend

## External Integrations (third-party)

| Service | Provider | Назначение |
|---------|----------|------------|
| NowPayments | Crypto | Депозиты (пополнение баланса) |
| Stripe (future) | Fiat | Депозиты картой |
| Telegram MTProto | Telegram | Отправка сообщений, боты |
| Pexels | Pexels API | Поиск стоковых изображений |
| tgstat.ru | tgstat | Аналитика Telegram каналов |

## API Conventions

1. **Naming:** camelCase для полей, PascalCase для messages
2. **Errors:** стандартные gRPC error codes (`NOT_FOUND`, `INVALID_ARGUMENT`, `INTERNAL`, etc.)
3. **Pagination:** через `limit` + offset в proto messages
4. **Auth:** gRPC metadata `authorization: Bearer <jwt>`
5. **Tracing:** каждый gRPC call должен иметь `trace_id` в metadata (OpenTelemetry)

## OpenAPI Generation (planned)

`api-gateway` будет генерировать OpenAPI 3.0 spec из GraphQL schema для публичной документации. Это позволит внешним клиентам использовать REST/GraphQL/SDK автоматически.

> **TODO:** настроить `nestjs-openapi` или `graphql-openapi` для автоматической генерации.
