# AGENTS.md — yandex-kassa-module

High-signal reference. Every line exists because an agent would miss it otherwise. References but does NOT duplicate root `AGENTS.md` or `docs/AGENT_RULES.md`.

## OVERVIEW

- `@kvads/yandex-kassa-module` — NestJS module wrapping YooKassa (Yandex.Kassa) payment API.
- 24 source files: 1 module, 1 service, 21 DTOs, 1 barrel export. 33 files total with config.
- Pure HTTP client. No database dependency.
- Used by `payment-service` (gRPC :4004, WIP).
- Single method: `createPayment()` → POST to `https://api.yookassa.ru/v3/payments`.

## STRUCTURE

```
lib/
  index.ts              # barrel: re-exports dto/, module, service
  yakassa.module.ts     # NestJS module (providers + exports YaKassaService)
  yakassa.service.ts    # createPayment() — single public method
  dto/                  # 21 files, 1:1 mirror of YooKassa REST API shapes
```

## ENTRY POINTS

- `YaKassaModule` — import in consuming service's `imports` array.
- `YaKassaService.createPayment(CreatePaymentRequest)` — only public method. Returns `CreatePaymentResponse`.
- Barrel: `lib/index.ts` exports DTOs + module + service.

## WHERE TO LOOK

- `lib/dto/` — all request/response types. Matches YooKassa API spec exactly.
- `lib/yakassa.service.ts` — HTTP call logic. Currently one endpoint. Add new methods here.
- `lib/yakassa.module.ts` — NestJS DI wiring. Provides `YaKassaService`, `ConfigService`, `HttpService`.
- Root AGENTS.md `§Architecture` for module placement in the monorepo.

## CONVENTIONS

- **ESLint `naming-convention: 'off'`** — YooKassa external API uses snake_case. DTO field names MUST match YooKassa spec. Do NOT "fix" them. This is an intentional exception to project camelCase rule (see `docs/AGENT_RULES.md` Rule 8).
- `class-validator` decorators on DTO fields for runtime validation.
- `@nestjs/axios` `HttpService` for API calls (not raw axios/fetch).
- `ConfigService` from `@nestjs/config` provides YooKassa credentials (shopId, secretKey).
- `ConsoleLogger` for error logging in service.

## ANTI-PATTERNS

- Do NOT rename DTO fields to camelCase. They must mirror YooKassa's snake_case API wire format.
- Do NOT add new YooKassa endpoints without checking YooKassa REST API docs first.
- Do NOT hardcode credentials — always use `ConfigService`.
- Do NOT import `HttpModule` here. `HttpService` is available from NestJS DI when `HttpModule` is imported in the consuming app.

## COMMANDS

```bash
pnpm --filter @kvads/yandex-kassa-module build   # nest build
pnpm --filter @kvads/yandex-kassa-module test     # jest (rootDir: lib/)
pnpm --filter @kvads/yandex-kassa-module lint     # eslint (naming-convention off)
```

## NOTES

- YooKassa was formerly Yandex.Kassa. Russian payment processor.
- `index.ts` in module root re-exports `./lib`. This is the public API surface.
- Only `createPayment` is implemented. Missing: capture, refund, cancel, getPayment, getPaymentList.
- DTOs use Russian JSDoc comments — YooKassa docs are primarily in Russian.
- Keep this file in sync when adding new endpoints.
