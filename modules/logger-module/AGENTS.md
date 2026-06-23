# modules/logger-module/AGENTS.md

Reference for root AGENTS.md and docs/AGENT_RULES.md — do not duplicate.

## OVERVIEW
Structured logging for all backend services. Replaces `console.log`.
Built on winston with optional Elasticsearch, Logstash, Sentry backends.
Two loggers: `LoggerService` (winston-native CommonLogger), `AppLogger` (extends NestJS ConsoleLogger with winston + Sentry).

## STRUCTURE
```
lib/
  index.ts              barrel export
  logger.module.ts      NestJS Module (exports LoggerService)
  logger.service.ts     LoggerService + AppLogger
  logger.decorator.ts   @Logger, @ClassLogger, @MethodLogger, @LogDecorator
  logger.types.ts       ILoggerConfig, ILoggerAsyncOptions
  levels.ts             fatal(0)..trace(5)
  handlers.ts           exception / rejection handler factories
  transports.ts         getTransports (Console, File, Elasticsearch)
  options.ts            logger singleton + newLogger()
  decorator/            split decorators (class, method, barrel)
  transport/            ConsoleTransport (wraps NestJS ConsoleLogger)
  utils/                provider factory, inject decorator, helpers
```

## ENTRY POINTS
- `LoggerModule` — NestJS module to import in services
- `LoggerService` + `AppLogger` — injectable loggers
- `@Logger(prefix)` — DI decorator for prefix injection
- `@ClassLogger` / `@MethodLogger` / `@LogDecorator` — AOP logging
- `logger` singleton (from `options.ts`) — quick access outside DI

## WHERE TO LOOK
- Add transports → `transports.ts`, `transport/console.transport.ts`
- Modify levels → `levels.ts`
- Logger implementation → `logger.service.ts`
- Decorator logic → `decorator/` subdir
- DI wiring → `utils/logger.provider.ts`
- Async config → `utils/logger.inject.ts`

## CONVENTIONS
- ESLint `naming-convention: 'off'` — external deps in snake_case (winston3-logstash-transport, winston-elasticsearch)
- camelCase for own symbols (LoggerService, AppLogger, ILoggerConfig)
- Logger prefix via `@Logger()` decorator or `.setPrefix()` / `.setupFrom()`
- AppLogger recommended for new code (ConsoleLogger compat + Sentry)

## ANTI-PATTERNS
- `new LoggerService(...)` outside DI — use `options.ts` `logger` / `newLogger()` instead
- Mixing LoggerService and AppLogger in same service
- Editing root `logger.decorator.ts` — use split files in `decorator/` subdir
- Adding `console.log` for debugging — use the logger

## COMMANDS
```
pnpm --filter @kvads/logger-module build
pnpm --filter @kvads/logger-module lint
pnpm --filter @kvads/logger-module test
pnpm --filter @kvads/logger-module lint:fix
```

## NOTES
- Imported by all 6 backend services + many modules (top-3 imported module per root AGENTS.md)
- Sentry gated by `sentryDsn` in ILoggerConfig
- Root AGENTS.md references this module in Subdirectory table
- docs/AGENT_RULES.md Правило 8 covers naming conventions
