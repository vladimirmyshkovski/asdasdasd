# Task #218: novu-module — optional credentials, lazy client

**Status**: In Progress
**Branch**: `feature/218-novu-optional-api-key`
**Source**: `pnpm start:dev` падал в telegram-service на инициализации Novu-клиента — «Missing secret key. Set the NOVU_SECRET_KEY environment variable or pass a secretKey to new Novu(secretKey) constructor.» (известная проблема в корневом `AGENTS.md` → «Known issues»).

---

## Problem

`NovuService` создавал клиент в конструкторе:

```ts
constructor(@Inject("NOVU_OPTIONS") options: NovuModuleOptions) {
  this.client = new Novu(options.apiKey);
}
```

`new Novu('')` бросает `Missing secret key` — ошибка происходит **на этапе
сборки DI-графа**, то есть падает весь сервис, а не только отправка
уведомления. Локальная разработка, CI и любой стенд без credentials не
могли стартовать (`pnpm start:dev` → `telegram-service` не поднимался;
`payment-service` — тот же модуль, та же участь).

Документация при этом обещала обратное: `docs/CONFIGURATION.md` §3.5 —
«Пустая строка = модуль в no-op», `docs/modules/MODULES.md` — «известная
проблема, заведите ключ в `.env`».

## Scope

- `modules/novu-module/lib/novu.service.ts` — клиент создаётся лениво, при
  первом вызове `getClient()`; ключ резолвится как
  `options.secretKey → options.apiKey → NOVU_SECRET_KEY → NOVU_API_KEY`.
  Без ключа — ошибка с именем переменных (`NOVU_SECRET_KEY` / `NOVU_API_KEY`),
  а не падение сервиса на старте.
- `modules/novu-module/lib/novu.interfaces.ts` — `apiKey` становится
  опциональным, добавляется `secretKey` (secret key — основной формат в
  SDK v2).
- Регрессионный тест в `apps/backend/telegram-service/src/app.module.spec.ts`:
  DI-граф собирается **без** credentials, а `getClient()` падает только в
  момент отправки.
- Документация: `docs/modules/MODULES.md`, `docs/CONFIGURATION.md`,
  корневой `AGENTS.md` → «Known issues».

## Acceptance

- [x] `pnpm --filter @kvads/novu-module build` — green
- [x] `pnpm --filter @kvads/novu-module lint` — green
- [x] `pnpm --filter @kvads/telegram-service lint` — green
- [x] `pnpm --filter @kvads/telegram-service exec jest --maxWorkers=2` — green (20 suites / 93 tests)
- [x] `telegram-service` стартует без `NOVU_API_KEY`/`NOVU_SECRET_KEY`
      («Nest microservice successfully started»)
- [x] `getClient()` без ключей → ошибка, называющая `NOVU_SECRET_KEY`
