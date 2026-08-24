---

kanban-plugin: board

---

## Backlog

- [ ] **15.** Сделать более строгим `tsconfig.json`
- [ ] **16.** Написать строгий `eslint.config.ts` в котором мы укажем всякие `no-console`, `no-unusage-imports` и т.д
- [ ] **19.** Описать шаблон как генерировать StateLess микросервис, например, сервис генерации и поиска изображений, сервис генерации и поиска постов для социальных сетей. Задача иметь шаблон, при помощи которого можно по команде реализовать микросервис, от сервиса с 3-5 провайдеров, например, в случае по поиску изображений для постов, до GraphQL API и REST API в API Gateway, чтобы дальше можно было либо пользоваться API, либо самостоятельно подключаться frontend'ом (app) по graphql.
- [ ] **21.** Реализовать ряд seed скриптов для инициализации БД и заполнения её нужными данными. Одни скрипты нужны для инициализации проекта (различные настройки в `EdgeDB`/`Gel`), другие скрипты для генерации запросов, клиентов `ProtoBuf` и т.д.
- [ ] **22.** Подготовить всё для развёртывания в dev среде.
- [ ] **24.** Подготовить `dev` сервер (пока что просто на `docker-compose.yml`).
- [ ] **25.** Описать `kubernetes` для `production` среды.
- [ ] **26.** Наладить `Cloud` для `EdgeDB`/`Gel` для `production` среды.
- [ ] **28.** Написать тесты, задать нижнюю границу (текущий % покрытия) покрытия тестами, повышать % покрытия кода тестами, чтобы наладить тенденцию к 100% покрытия кода тестами. Описать это в `AGENTS.md`, чтобы `LLM` знал, что любой новый функционал должен быть покрыт, что % текущего покрытия должен быть сверен с указанным минимальным процентом покрытия (`Quality Gate`).
- [ ] **29.** Наладить сервис для платежей.
	- [ ] Подключить `NowPayments`.
- [ ] **30.** Подключить `Logger` не через декораторов, а глобально, на уровне `Module`
	- [ ] Определиться с выбором пакета.
	- [ ] Наладить хранение и доставку логов в рамках `docker-compose.yml`.
- [ ] **31.1.** Определить, какие документы нужно хранить в `Meilisearch`.
- [ ] **31.2.** Наладить чтение и запись в `Meilisearch` в рамках сервиса.
- [ ] **31.3.** Наладить чтение `Meilisearch` из `GraphQL`.
- [ ] **32.** Подумать по поводу аудита сессий MTProto.
- [ ] **33.** Подумать по поводу ротации API-ключей.
- [ ] **34.** Внедрить HTMX в Astro.
- [ ] **36.** Отправка Webhook во вне и создание карточки клиента внутри нашей CRM, для по создании нового диалога в аккаунте Telegram.
- [ ] **37.** Разобраться, где хранить DTO.
- [ ] **38.** Разобраться, где хранить GraphQL модели (сейчас они находятся в директории микросервиса, что мешает импорту из других мест. В частности, нужно генерировать связанные запросы, то есть, чтобы сервис Б вернул модель сервиса А, но модель А находится в директории микросервиса А, о которой микросервис не знает. Возможно модели будут лежать так же, где и gql клиент, не уверен).
- [x] **41.** Реализовать AuditLog
	- [x] Для AuthService — PR #148 (squash pending)
	- [x] Для CMSService — PR #149 (squash pending)
	- [x] Для TelegramService — PR #150 (squash pending)
	- [x] Для BillingService — PR #151 (squash pending)
- [ ] **42.** Реализовать базовый processing для наших Webhook, чтобы ими можно было управлять через сеттинги.
- [ ] **43.** Продумать про развёртывание Telegram Bot.
- [ ] **44.** Заменить Swagger на Scalar
	- [ ] Сделать MCP при помощи Scalar
		- [ ] Проверить его работоспособность.
- [ ] **45.** Нужно продумать сервис для покупки / аренды телефонных номеров. → [[Устройство проекта/Архитектура/Микросервисы/Telephony Service]]
- [/] **46.** Нужно продумать сервис для покупки / аренды Proxy для подмены IP адресов. → [[Устройство проекта/Архитектура/Микросервисы/Network Service]]
- [/] **47.** Media Service — поиск и хранение изображений, видео, GIF для постов, интеграция с провайдерами (Pexels, Pixabay, GIPHY) и MinIO. → [[Устройство проекта/Архитектура/Микросервисы/Media Service]]
- [ ] **48.** Сервис для рекомендаций контента.
- [ ] **49.** Сервис по оценке "крутости поста": соотношение реакций к просмотрам. Возможно при помощи TGStat можно получать к-во Forward'ов поста.
- [ ] **50.** Сделать в рамках EdgeDB (если возможно) подсчёт метрик эффективности по публикациям, каналам и т.д. Для удобного просмотра ROI и прочих метрик.
- [ ] **52.** Написать тесты Playwright, позволяющие пользователю авторизовываться
- [/] **54.** Trust Service — кросс-сервисный скоринг качества аккаунтов, номеров и прокси. → [[Устройство проекта/Архитектура/Микросервисы/Trust Service]]
- [ ] **55.** Написать тесты Playwright позволяющие авторизовываться, добавлять приложение (фейковое) Telegram, создавать план, публикацию.
- [ ] **56.** Дать описание того, где и как должен лажть Logger, как работать с HTMX
- [ ] **59.** Agent Service — нейросетевой ассистент платформы с иерархией агентов (Оркестратор, Маркетолог, Копирайтер, Аналитик, Фин. Менеджер) и системой скиллов через MCP (Scalar). → [[Устройство проекта/Архитектура/Микросервисы/Agent Service]]
- [ ] **62.** Написать интеграционные тесты для gRPC микросервисов
- [ ] **63.** Написать интеграционные тесты для API Gateway (REST)
- [ ] **65.** Наладить HealthCheck для API Gateway
- [ ] **84.** [[./84-cms-service-audit-refactoring.md|CMS Service audit + refactoring plan]] — глубокий аудит `apps/backend/cms-service`: 25 findings (схема, сервисы, консьюмеры, platform-coupling), Q1=audit-only, Q2=hybrid Channel ownership, Q3=durable queue (БД = source of truth), Q4=`Platform = <Telegram, YouTube>` для подготовки к YouTube Service. План: `.omo/plans/cms-service-audit.md`
- [ ] **85.** [[./85-cms-w1-schema-refactor.md|W1 Schema refactor]] — `Platform = <Telegram, YouTube>`, добавить `Channel { platform, platformChannelId }`, заменить `telegramAppId` → polymorphic `actor`, удалить дубликат `channelId`, добавить аннотации. Зависит от #84. → [[84-cms-service-audit-refactoring]]
- [ ] **86.** [[./86-cms-w2-service-split.md|W2 Service split]] — разбить `PublicationService` (689 строк) и `OrderService` (673 строки) на меньшие сервисы, вынести `fromTgMessagesToPublication` в `PublicationImporter`. Зависит от #84. → [[84-cms-service-audit-refactoring]]
- [x] **87.** [[./87-cms-w3-queue-consumer.md|W3 Queue/Consumer refactor]] — `PublicationJob` = source of truth, реализовать stub-handlers (`update`/`unpublish`), решить судьбу `PlanConsumer`/`OrderConsumer`, заменить unbounded `addResender`. Зависит от #84 (координация с #85 по `PublicationJob.status`). → [[84-cms-service-audit-refactoring]] *(PR #52, done 2026-07-03 — Part 1: F12, F13, F14, F17, F18, F19, F20. F8/F9/F11/F15 followup.)*
- [ ] **88.** [[./88-cms-w4-bugfixes.md|W4 Cross-cutting bug fixes]] — `Content.raw` через `libs/content-parser`, fix logger F17, fix typos F20, remove debug log F21b, **F21 вынесено в #91**. Зависит от #84. → [[84-cms-service-audit-refactoring]]
- [ ] **89.** [[./89-cms-w5-cache-decision.md|W5 ContentCacheProvider decision]] — implement или delete (planned-but-not-implemented cache-first layer). Зависит от #84. → [[84-cms-service-audit-refactoring]]
- [ ] **90.** [[./90-api-gateway-channel-aggregation.md|W6 API Gateway channel aggregation]] — GraphQL field resolver `channelMetadata` → RPC в platform-service (telegram/youtube). Зависит от #85 (Channel type должен существовать в cms-service). → [[84-cms-service-audit-refactoring]]
- [ ] **91.** [[./91-cms-payment-self-loop-investigation.md|Payment self-loop investigation (F21)]] — research: payment-service contract + business model. `from === to === organizationId` в 3 местах (order.service.ts:295-296, 404-405, 490-491). Возможен bug с финансовыми последствиями или audit-log pattern. **Не фиксить без подтверждения от product.** → [[84-cms-service-audit-refactoring]]
- [ ] **92.** [[./92-cms-w7-channel-settings.md|W7 ChannelSettings new feature]] — настройки канала для контроля количества incoming forwarded постов (max per day/week/month). Новая фича, не рефакторинг. **Зависит от #85** (Channel type должен существовать). Параллельно с W2/W3/W4/W5/W6.
- [ ] **93.** [[./93-cms-api-gateway-readiness.md|CMS API Gateway production-readiness]] — audit api-gateway/src/cms/ vs api-gateway/src/auth/ (эталон). 4 sub-PR plan: (1) auth barrel exports (permission decorators/guards), (2) apply @Public()/@RequirePermission() на CMS resolvers, (3) plan CRUD (update/delete/list) + content list, (4) DTOs для order и publication (12-20 файлов). Predecessors: #52 (W3 Part 1), #53 (F11 partial), #54 (@auth path aliases — merged). Depends on: auth exports, alias infrastructure. Подробный audit + file map в task файле.
- [ ] **77.** [[./77-centralize-eslintrc.md|Централизовать ESLint конфиги]]
- [ ] **131.** [[./131-cms-audit-closure-batch.md|CMS audit-closure batch — push score from 82 → ≥85]] — closed via PR #121 + PR #124. Remaining 1pt (§12 `as unknown as` cleanup in plan.service.ts) deferred — requires `parseGRPCResponse` generic refactor.
- [ ] **132.** [[./132-geldata-gel-upstream-issue-filing.md|File KNOWN_ISSUES #11 upstream issue to geldata/gel]] — no code change, just GH issue filing. Draft at `.omo/drafts/geldata-gel-issue-pointers-empty.md`.
- [ ] **133.** [[./133-throttler-scoped-providers-refactor.md|Refactor GqlThrottlerGuard — scope to GQL resolvers]] — closed via PR #124 (no score change, architectural cleanup).

- [x] **152.** [[./152-host-build-rimraf-fix.md|`rimraf dist` → `rm -rf dist` механическая замена]]
- [x] **153.** [[./153-proxy-client-telegram-integration.md|Integrate proxy-client-module в telegram-service]] — done 2026-08-21. Soft-fail providers + @Optional() DI + getSessionWithProxy() + conditional consumer usage через `TELEGRAM_USE_PROXY=true`. e2e 140/5/0 ✅. Branch `feature/153-proxy-client-telegram-integration`, commit `afd64b448`. e2e test отложен → отдельная задача #154 (нужен telegram-service в test stack). → [[./153-proxy-client-telegram-integration]] — permanent fix для host-side `pnpm --filter @kvads/*-module build` (после закрытия TASKS/151 через infra workaround). pnpm 9.15.0 hoisting bug не лечится config'ом, но конкретный симптом в prebuild скриптах обходится заменой `rimraf` на встроенный `rm -rf`. Backlog — не блокирует e2e.
## In Progress

- [ ] **27.** Наладить `CI/CD` для развёртывания после обновления кода в `dev` и `prod` средах. → [[27. CI/CD]]
- [ ] **64.** Сделать DTO для всего в API Gateway
- [ ] **67.** Починить все e2e тесты auth-service (19/19 проходят) → [[67. Fix auth-service e2e test failures]]
- [ ] **99.** Fix CI e2e pipeline to use PR source (not pre-built `latest` image) — PR-source build via `pr-{N}-{short-sha}` tag → [[99-ci-e2e-pr-source]]
- [/] **102.** [[./102-cms-api-gateway-readiness.md|CMS API Gateway production-readiness]] — 12 atomic sub-PRs from `develop`, target **51/100 → 99/100** (matching auth). Plan: `.omo/plans/102-cms-api-gateway-readiness.md`. Audit: `.omo/drafts/97-cms-api-gateway-readiness-audit.md`. 5 open decisions pending user input before sub-PR 1.
- [ ] **103.** [[./103-telegram-api-gateway-readiness.md|Telegram API Gateway production-readiness]] — audit + harden telegram/ to 99/100 (currently —/100). Sibling of #102.
- [ ] **104.** [[./104-billing-api-gateway-readiness.md|Billing API Gateway production-readiness]] — audit + harden billing/ to 99/100. Special: NowPayments webhook HMAC.
- [ ] **105.** [[./105-media-api-gateway-readiness.md|Media API Gateway production-readiness]] — audit + harden media/ to 99/100 (smallest domain, 5 files).
- [x] **107.** [[./107-create-grpc-service-readiness-checklist.md|Create gRPC service-readiness checklist]] — closed 2026-08-06. Created `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` with 6 gRPC-specific sections (16-21, totaling 20pt). For backend services: §1-15 re-weighted to 80pt + §16-21 = 20pt = 100pt. For api-gateway domains: §1-15 = 100pt, §16-21 N/A. Future audits of auth-service/cms-service/telegram-service/payment-service/billing-service use this checklist.
- [ ] **108.** [[./108-frontend-readiness-checklist.md|Create frontend-readiness checklist]] — Astro apps rubric (SSR/hydration, WCAG, Core Web Vitals).
- [ ] **109.** [[./109-unify-grpc-service-patterns.md|Unify gRPC service patterns]] — convert content.service `Observable+firstValueFrom` → `parseGRPCResponse`.
- [x] **110.** [[./110-permission-naming-convention.md|Permission naming convention]] — done via 3 sub-PRs (PR #97 PERMISSIONS.md, PR #98 +5 cms perms, PR #119 api-gateway wiring). → [[./110-permission-naming-convention]]
- [x] **111.** [[./111-cms-api-gateway-final-7pts.md|Close the 7-pt gap on cms]] — done via 8 sub-PRs (PR #99-#104, #111, #119). cms 92 → 96. → [[./111-cms-api-gateway-final-7pts]]
- [/] **112.** [[./112-readiness-cli-ci-gate.md|Production-Readiness CLI verifier + CI gate]] — JSON scoreboard CI gate. T1-regress / score-drop detection. Plan: `.omo/plans/112-readiness-cli-ci-gate.md`.
- [x] **100.** [[./100-fix-dockerfile-builds.md|Fix pre-existing Dockerfile build bugs (rimraf missing + .npmrc not copied)]] — closed via PR #68 → `520e7cadb`. Two pre-existing bugs fixed: (A) `rimraf` missing from `libs/gql/devDependencies`, (B) `telegram-service/Dockerfile` missing `.npmrc` COPY. Both verified via local `docker build`. Bug C (stale error/loading refs) deferred to #101. → [[./100-fix-dockerfile-builds]]
- [x] **101.** [[./101-fix-gql-stale-error-loading-refs.md|Fix stale `error`/`loading` refs in libs/gql query helpers]] — closed via PR #69 → `ac3b97c07`. Removed vestigial `if (error)` / `if (!loading && data)` refs from 19 query helpers in `libs/gql/src/api/**/queries/*.ts`. Verified via `apps/frontend/app/Dockerfile` build pass. → [[./101-fix-gql-stale-error-loading-refs]]

- [x] **150.** [[./150-proxy-client-module.md|`proxy-client-module` (Strategy Pattern, MVP)]] — library MVP done 2026-08-18. 5 commits merged в develop через squash (`fe5fb0aae` Quality gates: lint clean, 30/30 jest tests, e2e green 140/5/0). Библиотека готова к DI consumption. Integration в telegram-service → [[./153-proxy-client-telegram-integration]]. → [[./150-proxy-client-module]]


## Done

- [x] **82.** Fix libs/proto build pipeline: drop `compile:pb:js` source pollution, add `exports` map with `"./target/*"` wildcard, rewrite 155 imports across 120 files from `@kvads/proto/{src,dist}/target/...` → `@kvads/proto/target/...`, add `paths` to 8 tsconfigs, verify with e2e (8 suites passed, 25 tests, 4 skipped) → [[82-proto-build-imports-fix]] (PR #31 + PR #35 merged)
- [x] **81.** Prevent Task Lifecycle Check first-push failure → [[81-lifecycle-check-docs-fix]] (PR #29 merged)
- [x] **80.** Add CMS service to local e2e test stack: add `cms` container to `infra/test/docker-compose.yml`, init cms EdgeDB, use `CMS_SERVICE_URL` env, run 4 cms e2e suites alongside auth e2e via `pnpm test:e2e:local:teardown` → [[80-cms-e2e-test-stack]] (PR #25 merged)
- [x] **78.** Align auth-gateway module structure: extract ApikeyModule/Service/Resolver, centralize `IS_PUBLIC_KEY`, switch to per-module loggers, remove hard-coded JWT secret → [[78-auth-gateway-alignment]]
- [x] **79.** Update dev dependencies (merge Dependabot PRs #2, #3, #4) → [[./79-update-dev-types.md]] (PR #30)
- [x] **8.** Подключить DependaBot к репозиторию
- [x] **17.2.** Переписать старые связи с account на organization
- [x] **18.** Реализовать балансы
	- Описать архитектуру — [[Балансы]] ✅
- [x] **73.** Move inline EdgeQL queries to dbqueries/ convention
- [x] **74.** E2E Test Restructuring
- [x] **72.** Split quality-gate.yml into Lint and Build jobs (capitalized display names)
- [x] **70.** Усилить adoption §2.5 — PR template + CI check
- [x] **75.** Remove authToken Vestige from Proto and Services → [[75-remove-auth-token-vestige]] (PR #22 merged)
- [x] **71.** Document Git Worktree workflow for multi-session development
- [x] **96.** [[./96-auth-api-gateway-production-readiness.md|Auth API Gateway production-readiness]] — 12 commits, 31 files, +1566/-212, PR #59 ready for merge. Includes type safety foundation, HTTP infrastructure (correlation IDs + AllExceptionsFilter + ValidationPipe whitelist), PermissionGuard roll-out, rate limiting, ApiKey DTO hardening, Prometheus /metrics, @ApiOperation summaries on all 32 auth methods / 7 controllers. CI: 4/4 PASS, e2e: 25/29.
- [x] **134.** [[./134-auth-audit-closure-batch.md|Auth audit-closure batch — 82 → 91]] — PR #128 (merged). +9pt.
- [x] **135.** [[./135-section10-cve-audit.md|§10 CVE audit for auth-service]] — PR #129 (merged). +2pt.
- [x] **137.** [[./137-permission-model-refactor.md|Permission model refactor for auth §3]] — PR #130 (merged). +2pt.
- [x] **69.** Auth API Gateway Consistency Fixes
- [x] **68.** Rewrite docs: Task Lifecycle + Done Criteria

- [x] [[66. Устранить все warnings и написать в VALIDATION.md, что их допускать нельзя]]
- [x] **61.** Разбить auth proto на подмодули, под каждую инстанцию.
- [x] **14.** Расширить REST всеми методами, которые есть в каждом сервисе
- [x] **14.1.** Сделать описание, составить план (подзадача расширения REST)
- [x] **40.** Подключить [Sentry](sentry.io).
- [x] **39.** Подключить [Novu Documentation](https://docs.novu.co/)
- [x] **35.** Подключить **PostHog**.
- [x] **60.** Подготовить `local` инфраструктуру.
- [x] **51.** Реализовать middleware в frontend/app
- [x] **1.** Добавление документации (`/docs`)
- [x] **2.** Добавление AGENTS.md для работы с документацией
- [x] **3.** Обновить версии библиотек и сервисов
	- Обновить MINOR пакеты, которые точно ничего не сломают
	- Обновить медиум риск пакеты
	- Обновить пакеты с высоким риском BREAKING CHANGES.
- [x] **4.** Исправить `tsconfig.json` и `tsconfig.build.json`
- [x] **5.** Произвести ревизию пакетов. Удалить максимум ненужного
- [x] **6.** Исправить husky или заменить на lefthook
- [x] **7.** Исправить ошибки ESLint
- [x] **9.** Удалить старый auth код в app
- [x] **10.** Удалить deprecated из app
- [x] **11.** Перейти с EdgeDB на Gel
- [x] **12.** Описать [[Работа/Проект по Telegram (KVADS)/Устройство проекта/Архитектура/Общее]] того, как у нас всё устроено от данных до фронтенда.
- [x] **13.** Описать шаблон того, как внедрять новые модели, как добавлять моделям поля, как генерировать запросы для этих новых полей. Как на основе моделей генерировать EdgeDB запросы, а дальше по цепочке до Astro, с сохранением строгой типизации TypeScript.
- [x] **17.** Реализовать организации, роли пользователей, команды
	- Описать архитектуру — [[Auth Service]]
- [x] **20.** Доделать `docker-compose.yml` чтобы проект легко было разворачивать с нуля
- [x] **23.** Реализовать запуск `EdgeDB` в `docker-compose.yml` и взаимодействие сервисов с БД в рамках `docker-compose.yml`.
- [x] **31.** Подключить `Meilisearch` в `docker-compose.yml`.
- [x] **76.** [[./76-fix-auth-service-edgeql-snake-case.md|Починить snake_case в auth-service EdgeQL]]

- [x] **147.** [[./147-local-e2e-triplet-root-cause.md|local e2e triplet root cause]] — closed via PR #144 → `408e77d18 fix(infra): #147 unblock pnpm test:e2e:local:teardown (triplet root cause)`. Three bottlenecks (duplicate reflect-metadata, jest version skew, cms-service postinstall wiping queries files) resolved in one PR. Baseline 140/5/0 e2e established.
- [x] **148.** [[./148-commit-astro-configs.md|Commit missing astro.config.mjs files]] — closed via PR #145 → `4f4692fbd chore(frontend): #148 commit missing astro.config.mjs files`. Both apps/frontend/{app,site}/astro.config.mjs теперь в tree.
- [x] **149.** [[./149-hoist-package-json-from-dist.md|Hoist package-json-from-dist для rimraf@6]] — closed via infra workaround TASKS/151 (host-side builds всё ещё broken → выделено в TASKS/152).
- [x] **151.** [[./151-fix-pnpm-hoisting.md|Fix pnpm hoisting blocker for e2e]] — closed 2026-08-18 via infra workaround (NOT config options A-D — все failed). Commits `b173b6265` (2-file fix: `infra/local/base.Dockerfile` `--ignore-scripts`, `infra/test/run.sh` `docker exec`), `fef055dfd` (KNOWN_ISSUES ## 18 RESOLVED). Branch `feature/151-pnpm-hoisting-fix` готов к merge.




%% kanban:settings
```
{"kanban-plugin":"board","list-collapse":[false,false,false]}
```
%%