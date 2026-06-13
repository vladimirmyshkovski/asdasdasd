# Common Module (@kvads/common-module)

## Description

Shared NestJS библиотека с декораторами, хелперами и gRPC клиентскими опциями.

## Exports

### Decorators (`lib/decorators/`)
- `MethodLoggerDecorator` - wraps async functions to log:
  - Invocation arguments
  - Return values
  - Errors with stack traces
  - Execution time (ms)
- `ClassLoggerDecorator` - applies MethodLoggerDecorator to all public methods of a class
  - Options to exclude methods
  - Walks prototype chain for inheritance

### Helpers (`lib/helpers/`)
- `parseGRPCResponse<T>()` - normalizes gRPC responses:
  - Promise → passthrough
  - Observable (RxJS) → Promise via firstValueFrom
  - immediate value → Promise

### Options (`lib/options/`)
- Pre-configured gRPC client options for ALL backend services:
  - Auth (localhost:4001)
  - CMS Plan/Content/Publication/Order (localhost:4002)
  - Telegram Auth/LegacyAuth/App/Bot/Channel (localhost:4003)
  - Payment Invoice/Plan/Currency/Amount/Operation (localhost:4004)
- Each export: `*_SERVICE_CLIENT_OPTIONS`
- Used with `@Inject()` in services

## Key Files

| File | Purpose |
|------|---------|
| `lib/index.ts` | Main entry, re-exports all |
| `lib/decorators/logger.decorator.ts` | MethodLoggerDecorator, ClassLoggerDecorator |
| `lib/helpers/index.ts` | parseGRPCResponse |
| `lib/options/client.options.ts` | All gRPC client configs |
| `package.json` | @kvads/proto workspace dependency |

## Usage

```ts
// Decorator usage
@Injectable()
@ClassLoggerDecorator({ exclude: ['privateMethod'] })
class MyService {
  @MethodLoggerDecorator()
  async myMethod(arg: string) { ... }
}

// Client options injection
@Inject(PAYMENT_INVOICE_SERVICE_CLIENT_OPTIONS)
private clientOptions
```

## Usage Across Services
- **api-gateway** - decorators on services, client options for gRPC injection
- **telegram-service** - decorators on controllers and proxy services
- **cms-service** - decorators on content and plan services/controllers
