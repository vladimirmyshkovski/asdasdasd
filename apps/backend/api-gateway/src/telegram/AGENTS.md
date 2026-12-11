# AGENTS.md — api-gateway/src/telegram

## OVERVIEW

Telegram domain — entry point for the 5 backend gRPC services that talk to Telegram via MTProto (`telegram` npm package on telegram-service) and the Bot API (Grammy). 5 proto subdomains: `app`, `auth`, `legacyauth`, `bot`, `channel`. Mix of REST controllers + GraphQL resolvers. All inter-service traffic goes through `parseGRPCResponse()`.

## STRUCTURE

```
telegram/
├── app/          # TelegramApp CRUD (REST + GQL) + sendCode/verify; @proto/telegram/app.pb
├── auth/         # New auth flow (REST + GQL) + legacyauth (legacy, deprecated); @proto/telegram/{auth,legacyauth}.pb
├── bot/          # TelegramBot CRUD via Grammy (no controller/resolver — gRPC proxy only); @proto/telegram/bot.pb
├── channel/      # TelegramChannel CRUD (REST + GQL); @proto/telegram/channel.pb
├── telegram.module.ts    # wires the 3 submodules (app, bot, channel)
├── telegram.interfaces.ts # @gel/generate output (not proto, NOT in this PR)
├── index.ts              # barrel exports
└── AGENTS.md             # this file
```

Apollo `include` exposes: `TelegramAppResolver`, `TelegramChannelResolver`. REST endpoints live in `*.controller.ts` per subdomain.

## WHERE TO LOOK

| Need | Look in |
|------|---------|
| DTOs / REST validation | `telegram/<sub>/dtos/*.dto.ts` |
| gRPC client wrapper | `telegram/<sub>/<sub>.service.ts` (onModuleInit) |
| GraphQL schema | auto-generated at runtime; resolvers in `telegram/<sub>/<sub>.resolver.ts` |
| Bot domain (no REST/GQL) | `telegram/bot/bot.service.ts` (gRPC proxy only) |
| Metrics | `src/common/prometheus/telegram-metrics.interceptor.ts` (T2.7) |
| Gateway subdomain map (REST/GQL/guards) | [`docs/telegram/GATEWAY_SUBDOMAINS.md`](../../../../../docs/telegram/GATEWAY_SUBDOMAINS.md) |
| Audit history | `docs/audits/telegram-honest-audit-2026-08-26.md` + `telegram-post-fix-2026-08-29.md` |

## CONVENTIONS

- All REST controllers (after PR #157): `@UseGuards(JwtAuthGuard)` + `@ApiBearerAuth('JWT-auth')` at class level. Per-method guards on `sendCode`/`verify` are still T2 pending.
- All GQL resolvers: `@UseGuards(GqlAuthGuard)` per-method (mostly `@ResolveField`).
- Per-endpoint `@Throttle({ default: { limit: 10, ttl: 60_000 } })` on `sendCode`/`verify` (T2.6, PR #163) — Telegram MTProto FLOOD_WAIT exposure.
- `parseGRPCResponse` canonical import: `from '@kvads/common-module'` (T1-AG-3 fix in PR #157).
- Legacy endpoints: JSDoc `@deprecated` tag (T2.5, PR #163) since NestJS/Swagger lack built-in `@Deprecated` decorator.
- No try/catch around gRPC calls in services — `parseGRPCResponse` already unwraps Observable.
- camelCase mandatory (per `docs/AGENT_RULES.md` Rule 8).

## ANTI-PATTERNS

1. Don't add unauthenticated REST controllers — PR #157 closed T1-AG-1 (CRITICAL auth bypass on `app`, `auth`, `legacyauth`). New REST endpoints MUST have `@UseGuards(JwtAuthGuard)` + `@ApiBearerAuth('JWT-auth')`.
2. Don't import `parseGRPCResponse` from `'../../common/helpers'` (legacy path) — use `@kvads/common-module`.
3. Don't delete the `HandleWebhookByBotId` gRPC RPC — it's a PLANNED stub for future HTTP webhook layer (T1-TS-1, PR #159). 0 callers today; do NOT re-litigate delete-vs-keep.
4. Don't write `console.log(input)` / `console.log(error)` in resolvers (T1-AG-2 closed by PR #158) — use `this.logger.error(...)` with structured context or remove.
5. Don't skip `@Throttle` on new `sendCode`/`verify` endpoints — rate limit matches apikey sensitivity class.
6. Don't reference `Legacyauth` controllers as canonical — they're deprecated (T2.5), point to `auth.controller.ts`.

## NOTES

- Telegram is the **largest** gRPC backend service (189 src files per audit). Api-gateway side is ~30 src files.
- Bot subdomain is **gRPC proxy only** — no controller/resolver on api-gateway. `bot.service.ts` exposes the gRPC client to other in-process callers (cms-service via its own client options).
- `legacyauth` (`auth/legacyauth.*`) has same operation names as `auth/` but different proto paths — deprecated per T2.5. Remove once all clients migrate; tracked in `TASKS/103-telegram-api-gateway-readiness.md`.
- Custom Prometheus metrics: `kvads_telegram_operations_total` + `kvads_telegram_operation_duration_seconds` (T2.7, PR #164). Labels: `domain|action|result` with `legacyauth` tracked separately.
- EdgeQL interfaces in `telegram.interfaces.ts` come from `@gel/generate` on `.edgeql` schemas — NOT from proto. Edit EdgeQL, not this file.
- See root [`apps/backend/api-gateway/AGENTS.md`](../../AGENTS.md) for HTTP infrastructure (CORS, helmet, throttler, metrics, correlation-id).
- See [`docs/telegram/ARCHITECTURE_CONCERNS.md`](../../../../../docs/telegram/ARCHITECTURE_CONCERNS.md) for 4 forward-looking design concerns (endpoint taxonomy, e2e seed, coupling state, direct-write).