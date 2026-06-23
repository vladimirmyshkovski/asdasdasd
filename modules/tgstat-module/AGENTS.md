# tgstat-module AGENTS.md

## OVERVIEW

TGStat API wrapper (Telegram channel analytics). NestJS module wrapping TGStat REST API via `@nestjs/axios` `HttpModule`. Used by telegram-service. 31 files in `lib/`.

## STRUCTURE

```
lib/
├── common/
│   ├── configs/       # Config interface + default config (tgstat.key)
│   ├── constants/     # Stub (empty index.ts)
│   └── options/       # Stub (empty index.ts)
├── dto/               # 6 files: addChannel, getChannelInfo, getChannelStat,
│                      #   getPostInfo, getPostStat, media + index.ts barrel
├── test/              # TGStatServiceMock (commented out, uses seed.ts)
├── index.ts           # Barrel: TGStatService, TGStatModule, dto exports
├── seed.ts            # 5 canned API response objects (unique feature)
├── tgstat.module.ts   # NestJS Module: ConfigModule + HttpModule
├── tgstat.service.ts  # Core: 5 API methods via HTTP client
└── tgstat.service.spec.ts  # Test spec (commented out)
```

## ENTRY POINTS

- `lib/index.ts` — barrel export: `TGStatService`, `TGStatModule`, `export * from './dto'`
- `lib/tgstat.module.ts` — NestJS module definition. Exports `TGStatService`. Consumed by telegram-service.
- `lib/tgstat.service.ts` — 5 methods:
  - `addChannel(dto)` — POST `/channels/add`
  - `getChannelInfo(dto)` — GET `/channels/get`
  - `getChannelStat(dto)` — GET `/channels/stat`
  - `getPostInfo(dto)` — GET `/posts/get`
  - `getPostStat(dto)` — GET `/posts/stat`

## WHERE TO LOOK

- `lib/tgstat.service.ts` — core logic, all 5 API calls, error handling
- `lib/dto/` — request/response types mirroring TGStat API shape
- `lib/seed.ts` — canned responses for test mocking (unique in monorepo)
- `lib/tgstat.module.ts` — module wiring, HttpModule config, exports
- `lib/common/configs/config.ts` — default config with `tgstat.key`

## CONVENTIONS

- **ESLint `naming-convention: 'off'`** — TGStat API returns snake_case. DTOs match API shape (`participants_count`, `tgstat_restrictions`). Required exception per docs/AGENT_RULES.md Rule 8.
- All 5 service methods use the same pattern: `firstValueFrom(httpService.get/post(...).pipe(catchError(...)))`
- DTOs use `class-validator` decorators (`@IsString`, `@IsNumber`)
- No Gel/EdgeDB dependency — pure HTTP API wrapper
- Config loaded via NestJS `ConfigModule.forRoot()`
- `common/constants/` and `common/options/` are empty stubs — ready for extraction

## ANTI-PATTERNS

- TGStat API URLs hardcoded as string literals in each method (extract to constants)
- Token passed as query param inline — security concern in existing code
- Tests commented out instead of fixed (`tgstat.service.spec.ts`, `test/index.ts`)
- Error handling: `catchError` throws string literal (`throw 'An error happened!'`) — use typed `RpcException` or `HttpException`
- No retry/backoff for TGStat API rate limits
- `const url` construction duplicated in every method — no base URL config
- `@IsString()` on `red_label: boolean` is a type mismatch bug in DTO

## COMMANDS

```bash
pnpm --filter @kvads/tgstat-module build
pnpm --filter @kvads/tgstat-module lint
pnpm --filter @kvads/tgstat-module test
```

## NOTES

- Root AGENTS.md lists this module in Modules section. Build order: proto -> content-parser -> tgstat-module before telegram-service.
- docs/AGENT_RULES.md Rule 8 covers naming-convention exception for external API packages.
- `lib/seed.ts` is the only module with canned API responses in the monorepo.
- snake_case in DTOs is intentional, matches TGStat API response format.
- Module originally from a separate monorepo (`pia/message-service`) — some test infrastructure remains commented.
