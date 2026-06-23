# pexels-module AGENTS.md

AI reference for Pexels stock photos module. Complements root AGENTS.md and
docs/AGENT_RULES.md — read those first.

## OVERVIEW

NestJS module wrapping the Pexels API. Provides `PexelsService` for image search
and `PexelsController` at `GET /image`. Caches via `@nestjs/cache-manager`
(Redis or in-memory). Images fetched eagerly, sliced by begin/end range.
Consumed by telegram-service and cms-service.

## STRUCTURE

16 source files in `src/`, 2 test files in `test/`:
```
pexels.module.ts      # DynamicModule with .register(config)
pexels.controller.ts  # GET /image
pexels.service.ts     # searchImage() — Pexels API + cache + slice
pexels.service.spec.ts
config/               # Redis/Cache/Pexels config types
dto/                  # Request/Response DTOs (snake_case via @Expose)
factories/            # CacheStoreFactory — redis or in-memory
validators/           # AmountConstraint decorator
```

## ENTRY POINTS

- **`PexelsModule.register(config)`** — dynamic module. App-wide
  `CacheInterceptor`. Exports `PexelsService`.
- **`GET /image`** — accepts `PexelsRequestDto` (query, page, begin, end).
  Returns `PexelsResponseDto`.
- **`PexelsService.searchImage(request)`** — cache key `${query}_${page}`,
  fetch on miss, slice by range.

## WHERE TO LOOK

- `config/configuration.interface.ts` — full env var shape (redis, cache, pexels).
- `dto/pexels.response.dto.ts` — `@Expose({ name })` for API snake_case fields.
- `factories/cache.store.factory.ts` — cache backend selection.
- `validators/amount.constraint.ts` — custom class-validator.

## CONVENTIONS

- **ESLint `naming-convention: 'off'`** — Pexels API returns snake_case. Rule
  disabled for DTOs. Unique. See docs/AGENT_RULES.md Rule 8 for normal policy.
- **`src/` NOT `lib/`** — UNIQUE among modules. Do not move to `lib/`.
- **camelCase for internal code** — snake_case only for DTO fields (with
  `@Expose`).
- **Dynamic module pattern** — `PexelsModule.register()` returns `DynamicModule`.
- **Cache-first** — `CacheInterceptor` at module scope + cache check in service.

## ANTI-PATTERNS

- **Placeholder errors** (`'blah blah blah'`) in `sendRequest()` — replace with
  descriptive messages if you touch that area.
- **Silent Redis fallback** — in-memory used when `redis.url` empty. Consumers
  may not expect this.
- **Pagination not exposed** — `next_page` / `prev_page` in API response but
  missing from controller.

## COMMANDS

Build: `pnpm --filter @kvads/pexels-module build`
Lint: `pnpm --filter @kvads/pexels-module lint`
Test: `pnpm --filter @kvads/pexels-module test`
E2E: `pnpm --filter @kvads/pexels-module test:e2e`
Sequential: `pnpm build:sequential` (depends on proto, before services)

## NOTES

- Changing `PexelsService.searchImage()` return type breaks telegram-service
  and cms-service.
- `naming-convention: off` and `src/` (not `lib/`) distinguish this module.
  Preserve both.
- Pexels API token from config env, never hardcoded.
