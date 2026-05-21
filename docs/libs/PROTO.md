# Proto Library (@kvads/proto)

## Description

**Protobuf code generation library** для NestJS microservices backend. Генерирует TypeScript gRPC клиенты/сервисы из `.proto` файлов через `ts-proto`, и EdgeDB интерфейсы через `@edgedb/generate`.

## Technology Stack
- **Code Generation**: ts-proto (proto → TypeScript)
- **Database Interfaces**: @edgedb/generate (EdgeDB schema → TypeScript)
- **Protocol**: gRPC

## Package Structure

| Package | Proto Files | Services |
|---------|-------------|----------|
| **auth** | auth.proto | AuthService (GetCurrentAccount) |
| **cms** | content.proto, publication.proto, order.proto, plan.proto | ContentService, PublicationService, PublicationActionOrderService, PlanService |
| **telegram** | app.proto, bot.proto, channel.proto, post.proto, auth.proto | TelegramAppService, TelegramBotService, TelegramChannelService, TelegramPostService, TelegramAuthService |
| **payment** | invoice.proto, plan.proto, operation.proto, currency.proto, amount.proto | PaymentEvmInvoiceService, PaymentPlanService, PaymentOperationService, PaymentCurrencyService, PaymentAmountService |

## Source Proto Files (`src/source/proto/`)

### Auth Package
- `auth/auth.proto` - GetCurrentAccount RPC

### CMS Package
- `cms/content.proto` - ContentService CRUD
- `cms/publication.proto` - PublicationService (publish/unpublish, statuses)
- `cms/order.proto` - PublicationActionOrderService (joins, views, emojis)
- `cms/plan.proto` - Plan definitions

### Telegram Package (largest)
- `telegram/app.proto` - TelegramAppService (Create, Get, SendCode, VerifyCode)
- `telegram/bot.proto` - TelegramBotService
- `telegram/channel.proto` - TelegramChannelService (1005 lines, 30+ operations)
- `telegram/post.proto` - Post operations
- `telegram/auth.proto`, `legacyauth.proto` - Auth services

### Payment Package
- `payment/invoice.proto` - PaymentEvmInvoiceService
- `payment/plan.proto` - PaymentPlanService
- `payment/operation.proto` - PaymentOperationService
- `payment/currency.proto` - PaymentCurrencyService
- `payment/amount.proto` - PaymentAmountService

## Generated Outputs (`src/target/`)

### ts-proto outputs (.pb.ts)
Generated from proto files:
- `target/auth/auth.pb.ts`
- `target/telegram/{app,bot,channel,post}.pb.ts`
- `target/cms/{content,publication,order}.pb.ts`
- `target/payment/{invoice,plan,operation,currency,amount}.pb.ts`

### @edgedb/generate outputs (.interfaces.ts)
Generated from EdgeDB schemas:
- `target/cms/cms.interfaces.ts`
- `target/payment/payment.interfaces.ts`
- `target/telegram/telegram.interfaces.ts`

## Generation Scripts

```json
"generate:proto:auth"      // Auth protos
"generate:proto:telegram"  // All telegram protos
"generate:proto:cms"        // CMS protos
"generate:proto:payment"    // Payment protos
"generate"                  // All protos
```

## gRPC Service Pattern

Each proto defines:
1. **Service** with RPC methods
2. **ErrorCode enum** for error handling
3. **Request/Response** messages with `oneof` for success/error

Example (ContentService):
```protobuf
service ContentService {
  rpc CreateContent(CreateContentRequest) returns (CreateContentResponse);
  rpc GetContentById(GetContentByIdRequest) returns (GetContentByIdResponse);
  rpc UpdateContentById(UpdateContentByIdRequest) returns (UpdateContentByIdResponse);
  rpc DeleteContentById(DeleteContentByIdRequest) returns (DeleteContentByIdResponse);
  rpc RestoreContentById(RestoreContentByIdRequest) returns (RestoreContentByIdResponse);
}
```

## Key Files
| File | Purpose |
|------|---------|
| `package.json` | Build scripts, dependencies, generation commands |
| `src/source/proto/` | 19 proto source files |
| `src/target/` | 57+ generated TypeScript files |
