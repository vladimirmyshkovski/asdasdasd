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
	- [x] Подключить `NowPayments`. — done via billing-service (PR #138-#142, #146). webhook HMAC, invoice create + webhook handlers in `apps/backend/billing-service/src/invoice/`. ProcessNowPaymentsWebhook + NowPaymentsService wired.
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
- [/] **37.** Разобраться, где хранить DTO. — **drift: done**. Convention: `<domain>/dto/*.dto.ts` per-resolver (auth/cms), 72 DTO files. See #64.
- [/] **38.** Разобраться, где хранить GraphQL модели. — **drift: partially done**. Gql codegen lives at `libs/gql/`, models shared via that path. Cross-service federation still needs design discussion (no GQL federation gateway deployed).
- [x] **41.** Реализовать AuditLog
	- [x] Для AuthService — PR #148 merged
	- [x] Для CMSService — PR #149 merged
	- [x] Для TelegramService — PR #150 merged
	- [x] Для BillingService — PR #151 merged
- [ ] **42.** Реализовать базовый processing для наших Webhook, чтобы ими можно было управлять через сеттинги.
- [ ] **43.** Продумать про развёртывание Telegram Bot.
- [ ] **44.** Заменить Swagger на Scalar
	- [ ] Сделать MCP при помощи Scalar
		- [ ] Проверить его работоспособность.
- [ ] **45.** Нужно продумать сервис для покупки / аренды телефонных номеров. → [[Устройство проекта/Архитектура/Микросервисы/Telephony Service]]
- [/] **46.** Нужно продумать сервис для покупки / аренды Proxy для подмены IP адресов. → [[Устройство проекта/Архитектура/Микросервисы/Network Service]] — partial: `proxy-client-module` (#150) shipped, telegram integration (#153) done. Telephony/Media not started.
- [/] **47.** Media Service — поиск и хранение изображений, видео, GIF для постов, интеграция с провайдерами (Pexels, Pixabay, GIPHY) и MinIO. → [[Устройство проекта/Архитектура/Микросервисы/Media Service]] — `pexels-module` exists (`modules/pexels-module/`), but Media Service not built. Sibling of #46.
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
- [/] **65.** Наладить HealthCheck для API Gateway. — **drift: done**. HealthCheckModule wired in api-gateway; per-service checks (auth/cms/gel/redis/graphql) live in `/health`. Logs `Health Check has failed! {cms-service: down}` on degradation.
- [ ] **84.** [[./84-cms-service-audit-refactoring.md|CMS Service audit + refactoring plan]] — глубокий аудит `apps/backend/cms-service`: 25 findings (схема, сервисы, консьюмеры, platform-coupling), Q1=audit-only, Q2=hybrid Channel ownership, Q3=durable queue (БД = source of truth), Q4=`Platform = <Telegram, YouTube>` для подготовки к YouTube Service. План: `.omo/plans/cms-service-audit.md`
- [ ] **85.** [[./85-cms-w1-schema-refactor.md|W1 Schema refactor]] — `Platform = <Telegram, YouTube>`, добавить `Channel { platform, platformChannelId }`, заменить `telegramAppId` → polymorphic `actor`, удалить дубликат `channelId`, добавить аннотации. Зависит от #84. → [[84-cms-service-audit-refactoring]]
- [ ] **86.** [[./86-cms-w2-service-split.md|W2 Service split]] — разбить `PublicationService` (689 строк) и `OrderService` (673 строки) на меньшие сервисы, вынести `fromTgMessagesToPublication` в `PublicationImporter`. Зависит от #84. → [[84-cms-service-audit-refactoring]]
- [x] **87.** [[./87-cms-w3-queue-consumer.md|W3 Queue/Consumer refactor]] — `PublicationJob` = source of truth, реализовать stub-handlers (`update`/`unpublish`), решить судьбу `PlanConsumer`/`OrderConsumer`, заменить unbounded `addResender`. Зависит от #84 (координация с #85 по `PublicationJob.status`). → [[84-cms-service-audit-refactoring]] *(PR #52, done 2026-07-03 — Part 1: F12, F13, F14, F17, F18, F19, F20. F8/F9/F11/F15 followup.)*
- [ ] **88.** [[./88-cms-w4-bugfixes.md|W4 Cross-cutting bug fixes]] — `Content.raw` через `libs/content-parser`, fix logger F17, fix typos F20, remove debug log F21b, **F21 вынесено в #91**. Зависит от #84. → [[84-cms-service-audit-refactoring]]
- [ ] **89.** [[./89-cms-w5-cache-decision.md|W5 ContentCacheProvider decision]] — implement или delete (planned-but-not-implemented cache-first layer). Зависит от #84. → [[84-cms-service-audit-refactoring]]
- [ ] **90.** [[./90-api-gateway-channel-aggregation.md|W6 API Gateway channel aggregation]] — GraphQL field resolver `channelMetadata` → RPC в platform-service (telegram/youtube). Зависит от #85 (Channel type должен существовать в cms-service). → [[84-cms-service-audit-refactoring]]
- [ ] **91.** [[./91-cms-payment-self-loop-investigation.md|Payment self-loop investigation (F21)]] — research: payment-service contract + business model. `from === to === organizationId` в 3 местах (order.service.ts:295-296, 404-405, 490-491). Возможен bug с финансовыми последствиями или audit-log pattern. **Не фиксить без подтверждения от product.** → [[84-cms-service-audit-refactoring]]
- [ ] **92.** [[./92-cms-w7-channel-settings.md|W7 ChannelSettings new feature]] — настройки канала для контроля количества incoming forwarded постов (max per day/week/month). Новая фича, не рефакторинг. **Зависит от #85** (Channel type должен существовать). Параллельно с W2/W3/W4/W5/W6.
- [/] **93.** [[./93-cms-api-gateway-readiness.md|CMS API Gateway production-readiness]] — **drift: done, see #102**. This task is the predecessor of #102 — was a backend-side hardening (F11/F8/F15), now superseded by #102 (api-gateway-side). Mark Done, close after re-audit.
- [ ] **77.** [[./77-centralize-eslintrc.md|Централизовать ESLint конфиги]]
- [x] **131.** [[./131-cms-audit-closure-batch.md|CMS audit-closure batch — push score from 82 → ≥85]] — closed via PR #121 + PR #124. Remaining 1pt (§12 `as unknown as` cleanup in plan.service.ts) deferred — requires `parseGRPCResponse` generic refactor.
- [ ] **132.** [[./132-geldata-gel-upstream-issue-filing.md|File KNOWN_ISSUES #11 upstream issue to geldata/gel]] — no code change, just GH issue filing. Draft at `.omo/drafts/geldata-gel-issue-pointers-empty.md`.
- [x] **133.** [[./133-throttler-scoped-providers-refactor.md|Refactor GqlThrottlerGuard — scope to GQL resolvers]] — closed via PR #124 (no score change, architectural cleanup).

- [x] **152.** [[./152-host-build-rimraf-fix.md|`rimraf dist` → `rm -rf dist` механическая замена]]
- [x] **153.** [[./153-proxy-client-telegram-integration.md|Integrate proxy-client-module в telegram-service]] — done 2026-08-21. Soft-fail providers + @Optional() DI + getSessionWithProxy() + conditional consumer usage через `TELEGRAM_USE_PROXY=true`. e2e 140/5/0 ✅. Branch `feature/153-proxy-client-telegram-integration`, commit `afd64b448`. e2e test отложен → отдельная задача #154 (нужен telegram-service в test stack). → [[./153-proxy-client-telegram-integration]] — permanent fix для host-side `pnpm --filter @kvads/*-module build` (после закрытия TASKS/151 через infra workaround). pnpm 9.15.0 hoisting bug не лечится config'ом, но конкретный симптом в prebuild скриптах обходится заменой `rimraf` на встроенный `rm -rf`. Backlog — не блокирует e2e.
- [x] **157.** [[./157-telegram-readiness-reaudit.md|Telegram readiness re-audit]] — Done via PR #196 (squash `cd9a21ef3`, 2026-12-06). Gateway 67/100 (2 T1), service 68/100 (0 open T1); readiness gate now supports `t1_closed`.
## In Progress

- [x] **174.** [[./174-billing-resolver-e2e.md|Billing resolver e2e + billing-service runtime wiring]] — Done via PR #216 (2026-12-07). 26 resolver tests with real guards; billing-service boot fixed (`GelModule` wiring + `createMicroservice`); `BILLING_SERVICE_URL` wired; billing-gateway 88 → 93.
- [x] **175.** [[./175-telegram-grpc-docs-multitenancy.md|Telegram-service gRPC docs + multi-tenancy review]] — Done via PR #217 (2026-12-08). §8 per-domain READMEs (`docs/telegram/grpc/`) + §21 verdicts for 6 unfiltered EdgeQL queries; closed cross-tenant `appId` hole on channel create; 75 → 78.
- [x] **176.** [[./176-telegram-readiness-backlog.md|Telegram-service readiness backlog]] — Done via PR #219 (2026-12-08). §16 structured errors, §12 service map/decision, §9 MTProto tests, §14 proto BC policy; telegram-service 78 → 86, production-ready, 0 T1.
- [x] **177.** [[./177-e2e-teardown.md|CI e2e stack teardown]] — Done via PR #220 (2026-12-08). `make down` on `always()` after E2E; stops the persistent-runner container/volume leak.
- [x] **184.** [[./184-cms-service-audit.md|cms-service honest readiness audit]] — **46/100, 4 T1 (2 critical): no tenant column (cross-tenant read + publish/charge), broken scheduling, hidden/leaking failures.** Audit complete 2026-12-09 (PR #229); fixes in follow-up tasks #228–#234. → `docs/audits/cms-service-honest-audit-2026-12-09.md`.
- [x] **178.** [[./178-auth-service-audit.md|auth-service honest audit]] — audit complete 2026-12-08: **49/100, 6 T1 (3 critical)**; fixes merged in PRs #221–#227. Re-audit 86/100. → `docs/audits/auth-service-honest-audit-2026-12-08.md`.
- [x] **179.** [[./179-auth-tenant-scoping.md|auth-service tenant scoping (T1-AS-1..3)]] — Backlog: body/path org vs authenticated org, unscoped `roleId`, API-key minting, cross-tenant e2e.
- [x] **180.** [[./180-auth-invitation-accept.md|auth-service invitation acceptance (T1-AS-5)]] — Backlog: accept route unusable for invitees, Member never inserted.
- [x] **181.** [[./181-auth-noop-mutations.md|auth-service no-op mutations (T1-AS-6)]] — Backlog: seven mutations return fake success without DB writes.
- [x] **182.** [[./182-auth-public-pii.md|auth-service public PII endpoints (T1-AS-4) + re-audit]] — PR #226: `@Public` снят с member/invitation by-id, 401/404 e2e; re-audit 65/100, 0 T1.
- [x] **183.** [[./183-auth-service-hardening.md|auth-service hardening to production-ready (65 → 85)]] — health/graceful, throttles, logging, config fail-fast, unit tests, docs, dead wiring.
- [x] **187.** [[./187-cms-error-ops.md|cms-service error contract and operations (T1-CMS-4)]] — fail-fast boot, grpc.health, global RPC filter, no internal message leaks, no swallowed DB errors, CMS_SERVICE_* config.
- [x] **188.** [[./188-cms-data-tests.md|cms-service data correctness and unit tests (T2-4, T2-5)]] — persist Content.raw, stringify list raw, correct by-channel query/mapping, raw validation, order amount guard, unit specs + quality gate.
- [x] **189.** [[./189-cms-deps-audit.md|cms-service deps, docs, observability (T2-6, T2-8)]] — remove dead modules/cache/config, align Nest CLI + jest, logger instead of console, audit-log plan/content mutations, fresh README/AGENTS/CMS docs + proto BC policy.
- [x] **190.** [[./190-cms-reaudit.md|cms-service type/error closure + readiness re-audit]] — delete dead builder pattern, typed content errors, Sentry capture + x-request-id correlation, re-audit 86/100 + scoreboard entry.
- [x] **191.** [[./191-frontend-t1-security.md|frontend T1 security (app + site)]] — sanitize publication HTML, remove session-token logging, fix PKCE cookie mismatch + add logout, site toast to textContent; commit both frontend audits.
- [x] **192.** [[./192-site-t2.md|site T2 hardening (31 → 88/100)]] — merged in PR #236; security headers, SEO/i18n, a11y, local assets + deferred analytics, observability, ESLint/strict TS/tests/bundle budget in CI, dead placeholder cleanup.
- [x] **193.** [[./193-app-t2.md|app T2 hardening (30 → 88/100)]] — merged in PR #237; security headers + session timeouts, a11y foundations, observability, lazy assets + bundle budget, ESLint/tests/CI, 25 dead files removed.
- [x] **194.** [[./194-content-version-sharing.md|content versioning — shared MessageContent rows (#222 port)]] — album link on `Content.messages` + `@position`, immutable generations via `prev`, transactional version build, `CONFLICT` on foreign `prevId`, Telegram diff by id/prev/position.
- [x] **195.** [[./195-minio-edge-network.md|publish dev-stack host ports (minio/console/edgedb)]] — non-internal `edge` network, loopback binds, docs + KNOWN_ISSUES §23; ported from PR #218, merged in #239.
- [x] **196.** [[./196-auth-list-organizations.md|auth-service listOrganizations returns account organizations]] — service reads `getOrganizationsByAccount`, gateway uses API-key account instead of query, unit + e2e coverage; merged in PR #240.
- [x] **197.** [[./197-dependabot-config.md|fix dependabot config]] — dead `target-branch: 11_12_25_ivan` removed, `@types/*` grouped into one monthly PR, conventional `chore(deps)` prefix; merged in PR #241.
- [x] **198.** [[./198-atomic-wallet-balance.md|billing-service atomic wallet balance updates]] — transactional `applyBalanceDelta` for credit/debit/escrow, Gel retries serialization conflicts; T3 row-level-lock item closed; merged in PR #242.
- [ ] **199.** [[./199-auto-import-tg-publications.md|auto-import of telegram messages as publications]] — push-детектор (grammy `NewMessage`/`Album`), redis-lock лидера, дедуп в 3 слоя (watermark, детерминированный job-id, проверка в cms), `Publication.autoImported`, RPC `AutoImportTelegramMessages`/`SetChannelAutoImport`/`GetTelegramPostIdsByTgIds`.
- [x] **200.** [[./200-telegram-client-lifecycle.md|telegram-service MTProto client lifecycle]] — one shared client pool, connect once, graceful disconnect, destroy removes the instance; invalidate on session write; port of #243, merged in PR #245.
- [ ] **202.** [[./202-telegram-permission-negative-tests.md|telegram-gateway permission-model negative tests]] — 403 coverage for every mutating app/channel/proxy/legacy route; happy paths need a live MTProto session (201 reserved for #244).
- [x] **203.** [[./203-auth-dedicated-permissions.md|dedicated OrgUpdate / OrgDelete / ApiKeyManage permissions]] — split org mutation and API-key management off `OrgChangeRoles`; enum + backfill migration + gateway decorators + e2e; merged in PR #247.
- [ ] **204.** [[./204-telegram-channel-swagger.md|Telegram channel Swagger coverage]] — `@ApiOperation` on the last undocumented telegram controller (7 endpoints), names the required channel permission; §8 closure.
- [x] **205.** [[./205-telegram-typed-user.md|Telegram gateway typed user payloads]] — replace 34 inline `{ token; account }` annotations with `JwtUserPayload`; §1 closure; merged in PR #249.
- [x] **206.** [[./206-telegram-gateway-docs.md|Telegram gateway subdomain documentation]] — per-subdomain gateway map, drop the stale §4 item (no gateway route), record the GQL permission gap; §13 closure; merged in PR #250.
- [x] **207.** [[./207-telegram-gql-permissions.md|Telegram GQL permission parity]] — Done via PR #251 (squash `c9008844c`, 2026-12-11). 19 GQL roots gated with `PermissionGuard` + `Telegram*` permissions; field resolvers stay transitive, tenant semantics unchanged. Also fixed GQL-wide `req.ip` crash (`GqlThrottlerGuard` is now the global guard) and the masked guard-error 500 in `AllExceptionsFilter`.
- [x] **208.** [[./208-auth-grpc-deadlines.md|auth-service §16: gRPC deadlines and infra status codes]] — Done via PR #252 (squash `bd0ea05d8`, 2026-12-11). `withGrpcDeadline` on all 9 auth clients + `GrpcDeadlineInterceptor`; 39 infra envelope returns became `RpcException INTERNAL` (business errors keep the documented envelope convention).
- [x] **209.** [[./209-cms-payload-validation.md|cms-service §6: UUID/enum/date validation]] — Done via PR #253 (squash `026e85f58`, 2026-12-11). `@IsDateString`/`@IsIn` DTOs; cms-service `parsePublicationStatus`/`parseIsoDate`/`assertDateRange` at the handler boundary (publication create/update, plan create/update, six order RPCs); `INVALID_STATUS = 13` append-only; malformed payloads return 400 / `INVALID_*` instead of reaching EdgeQL.
- [x] **210.** [[./210-signed-internal-context.md|auth-service §3: signed internal context]] — Done via PR #254 (squash `8404fd781`, 2026-12-11). HMAC-SHA256 `x-internal-context` over the org the gateway authorized; auth-service requires it for every org-scoped RPC and overwrites the payload org; `INTERNAL_CONTEXT_SECRET` in compose/env, prod fail-fast.
- [x] **211.** [[./211-auth-rpc-observability.md|auth-service §7: RPC failure metrics, Sentry capture, correlation id]] — Done via PR #255 (squash `b5658fabf`, 2026-12-12). `kvads_auth_service_rpc_total{method,result}` on an opt-in `AUTH_METRICS_PORT`; unexpected errors captured in Sentry; gateway forwards `x-request-id` so auth logs join the request.
- [x] **212.** [[./212-cms-mutation-throttles.md|cms-service §4: per-endpoint throttles for publish/delete/order]] — Done via PR #256 (squash `1d8cbdea0`, 2026-12-12). 20 req/60 s on publication writes and the order/execution mutations, REST + GQL; reads stay on the global guard. First PR built by the new single-image filter (api-gateway only); e2e needed one rerun after an unrelated 10 s auth RPC deadline flake.
- [x] **213.** [[./213-cms-publication-casts.md|cms-service §1: remove publication boundary casts]] — Done via PR #263 (squash `c420929ea`, 2026-12-12). No `as unknown as`/`as never` left between generated EdgeQL rows and proto DTOs; the nullable `channelId`/`postId`/`content` columns are mapped with `?? undefined` (CI caught the `postId` miss, the first pass only mapped `content`). Wire format unchanged.
- [x] **214.** [[./214-auth-read-throttles.md|auth-service §4: per-endpoint throttles on read/list routes]] — Done via PR #264 (squash `d02636abd`, 2026-12-12). 60 req/60 s on auth reads, 20 req/60 s on invitation-by-token; mutations already limited. Auth row is now down to §5 (TLS/mTLS) and §12 (provider boilerplate).
- [x] **215.** [[./215-ci-changed-image-matrix.md|CI: build only changed PR images]] — Done via PR #260 (squash `78c94ebdb`, 2026-12-12). `scripts/ci/changed-areas.sh` path→image map shared by `dev.yml`/`build.yml`; PR builds changed images only, e2e uses the PR tag for those and `latest` for the rest; `infra/ci` per-service tags; also fixed the shallow-base-fetch and skipped-`needs` bugs that silently skipped all checks. PR #260 e2e (latest images, no build) passed in 8m30s.
- [x] **216.** [[./216-grpc-mtls.md|gRPC mTLS for auth-service and cms-service]] — Shared internal CA, gateway client certs, services require client certs; dev/CI cert generation in compose, production from secrets; health-probe exception documented. — Done via PR #266 (2026-12-12). `@kvads/common-module/lib/grpc/tls.ts` resolves server/client credentials from files; auth and cms require a gateway client certificate, production boot fails without the TLS env, and the CI e2e asserts plaintext and certless clients are rejected.
- [x] **217.** [[./217-telegram-service-error-helper.md|telegram-gateway §2: unified `getTelegramServiceError()` helper]] — One mapping point from the telegram proto error codes (app/auth/bot/channel) to NestJS HTTP exceptions: 404 not-found, 403 permission, 409 conflict, 400 invalid, 502 unknown; original message preserved. — Done via PR #259 (squash `338737cbe`, 2026-12-12). Every telegram delegation maps through the helper; malformed ids are rejected at the gateway boundary.
- [x] **218.** [[./218-auth-domain-agents-md.md|api-gateway auth domain: AGENTS.md (§13)]] — Guard matrix (REST `ApiKeyGuard` vs GQL `GqlAuthGuard`), `@Public`, `assertPermission` resource-org rule, error helpers, deadline/internal-context wiring, test map. Docs only. — Done via PR #267 (squash `b1bc11750`, 2026-12-12). Docs only: the api-gateway auth domain now has its own AGENTS.md (guards, error helpers, deadline/internal-context wiring, test map); §13 removed from the readiness backlog.
- [x] **219.** [[./219-billing-error-helper.md|billing-gateway §12: `getBillingServiceError()` helper]] — Map gRPC statuses to HTTP (404/400/409/403/401/502/504), preserve the message, wrap the eight `BillingService` delegations; billing-service `activatePlan` answers `NOT_FOUND` instead of `UNKNOWN`. — Done via PR #268 (squash `890211430`, 2026-12-12). One helper maps every billing gRPC status to HTTP; `activatePlan` answers `NOT_FOUND` instead of `UNKNOWN`, so a missing plan is a 404 not a 500.
- [x] **220.** [[./220-auth-throttles-response-schemas.md|auth §4/§8/§11: throttles, response schema, config verdict]] — Explicit `@Throttle` on nine mutating auth handlers (creates 20/60 s, sensitive 10/60 s, check-permission 60/60 s); `type:` on the organization create response; §11 closed as obsolete (0 `process.env` refs, global Zod schema). — Done via PR #269 (squash `473e3d215`, 2026-12-12). Nine mutating auth handlers carry explicit `@Throttle` budgets (creates 20/60 s, accept/leave/account 10/60 s, check-permission 60/60 s), pinned by a metadata spec; the organization create response documents its DTO; §11 closed as obsolete.
- [x] **221.** [[./221-auth-service-catch-helper.md|auth-service §12: collapse the try/catch boilerplate]] — `logAndFailRpc()` in `common/rpc-error.ts`; 35 identical catch bodies become one line, keeping the log label, INTERNAL status and message; audit-log's swallow-on-failure catch stays. — Done via PR #270 (squash `636e41229`, 2026-12-12). `logAndFailRpc()` replaced 34 duplicated catch bodies; the audit-log swallow-on-failure catch stays.
- [x] **222.** [[./222-cms-service-metrics.md|cms-service §7: service-side RPC metrics]] — `kvads_cms_service_rpc_total{method,result}` via a global interceptor, opt-in `CMS_METRICS_PORT` serving `/metrics`; ported from auth-service #211. Correlation-id-in-error-payload stays out (gRPC status has no fields). — Done via PR #271 (squash `4b06a608b`, 2026-12-12). `kvads_cms_service_rpc_total{method,result}` served on an opt-in `CMS_METRICS_PORT`; correlation-id-in-error-payload is impossible over gRPC, request-id stays in logs/Sentry.
- [x] **223.** [[./223-publication-job-deprecation.md|cms-service §14: retire legacy PublicationJob writes]] — delete the six dead `create*Task` methods and `PublicationJobDatabaseProvider` (the only writers, no readers); Bull is the scheduler. The entity drop is a phase-2 destructive migration documented in `docs/cms/PUBLICATION_JOB_DEPRECATION.md`. — Done via PR #272 (squash `c31b818a8`, 2026-12-12). The only writers of legacy `PublicationJob` rows are gone (phase 1); the destructive entity drop is a separate migration.
- [x] **224.** [[./224-cms-payment-treasury.md|cms-service §18: F21 payment self-loop (treasury)]] — `getBalanceByAccount` is `income - outcome`, so `from == to` cancelled itself out and orders were free. Platform orders credit `PLATFORM_TREASURY_ACCOUNT_ID` (missing env throws), emoji execution pays the app owner directly. — Done via PR #275 (squash `f0ecf53d0`, 2026-12-12). Platform-priced orders credit `PLATFORM_TREASURY_ACCOUNT_ID` instead of looping back to the payer; emoji execution pays the app owner directly, so the balance actually drops.
- [x] **225.** [[./225-site-a11y.md|site §6: prefers-reduced-motion + automated a11y gate]] — global reduced-motion block (incl. ViewTransitions), `plugin:astro/jsx-a11y-recommended` (34 rules) in the site lint, and a node:test layout contract for the skip link / main landmark. — Done via PR #273 (squash `e449420a3`, 2026-12-12). `Layout.astro` honours `prefers-reduced-motion`; `plugin:astro/jsx-a11y-recommended` gates lint; a node:test layout contract runs in CI.
- [x] **226.** [[./226-cms-order-idempotency.md|cms-service §19: financial idempotency for order creation]] — optional `idempotencyKey` on the create RPCs with an exclusive constraint and an org-scoped lookup; a replay returns the stored order, a lost insert race resolves to the winner, and a failed charge deletes the just-created row. — Done via PR #276 (squash `c5de1efcb`, 2026-12-12). Optional `idempotencyKey` with an exclusive constraint and org-scoped lookup; a replay returns the stored order, a lost race resolves to the winner, a failed charge deletes the row.
- [x] **227.** [[./227-auth-audit-actor.md|auth audit log (#41): signed actor context]] — the gateway signs `{organizationId, accountId}` into `x-internal-context`; auth-service exposes the verified context via ALS, `AuditLogService` defaults the actor to it, and all 11 auth mutations record their action. — Done via PR #277 (squash `06efa81fa`, 2026-12-12). The gateway signs `{organizationId, accountId}` into `x-internal-context`; auth-service exposes it via ALS and all 11 auth mutations record their audit action.
- [x] **228.** [[./228-billing-edgeql-naming.md|billing-service §12: camelCase EdgeQL parameters]] — every snake_case query parameter (`$organization_id`, `$amount_cents`, `$np_invoice_id`, …) is renamed to camelCase across the 11 `.edgeql` files, the committed generated queries and the three DB providers. Rename only. — Done via PR #274 (squash `27f842337`, 2026-12-12). Every snake_case EdgeQL parameter is camelCase across `dbqueries/**/*.edgeql`, the committed generated queries and the three DB providers; the provider e2e specs follow.
- [x] **229.** [[./229-app-dependency-audit.md|app §12: `pnpm audit` in a memory-bounded job]] — a weekly `workflow_dispatch`-able job runs `pnpm audit --prod --audit-level=high` with an explicit 6 GB heap (the default 4 GB OOMs on this lockfile), publishes the report to the job summary and stays advisory. — Done via PR #278 (squash `8a04b9a6f`, 2026-12-12). Weekly + on-demand `pnpm audit --prod --audit-level=high` with an explicit 6 GB heap, report in the job summary, advisory (pre-existing advisories are not a red gate).
- [x] **230.** [[./230-cms-publication-split.md|cms-service §12: split `publication.service.ts`]] — finish the publisher extraction: one publish/unpublish implementation in `PublicationPublisherService` (with the audit rows the partial split dropped), `PublicationService` delegates, the Bull consumer uses the publisher for `unpublish` too. — Done via PR #279 (squash `dad0a634a`, 2026-12-12). One publish/unpublish implementation in `PublicationPublisherService` (audit rows restored), `PublicationService` delegates, the Bull consumer uses the publisher for unpublish; publisher spec added.
- [x] **231.** [[./231-frontend-dependency-refresh.md|frontend: dependency refresh within current majors]] — `pnpm update` for app+site plus same-major `pnpm.overrides` for patchable transitives (`dompurify`, `@fastify/busboy`, `nanoid`, `postcss`, `browserslist`, `js-yaml`, `cross-spawn`, `source-map-js`, `probe-image-size`); no major bumps. — Done via PR #280 (squash `6a798fd51`, 2026-12-12). Direct deps refreshed within majors, PostHog slim build (57 kB gzip), root `latest` devDeps pinned, dead `overrides:` block removed (real fix in #233).
- [x] **232.** [[./232-astro-major-upgrade.md|frontend: Astro major upgrade (app 3→7, site 4→7)]] — Site done via PR #282 (squash `ca27e3c63`, 2026-12-12): Astro 7.5.1, `@astrojs/node` 11.2.0, Netlify adapter 8 (dev-only), PostCSS instead of `@astrojs/tailwind`, Node 22.23.4; site audit 13 → 0. App 3 → 7 next. — Done via PR #282 (site, squash `ca27e3c63`) and PR #283 (app, squash `494755b62`), 2026-12-12. Astro 7.5.1 on both apps, `@astrojs/node` 11.2.0, PostCSS instead of `@astrojs/tailwind`, Node 22.23.4; frontend audit high/critical 33 → 2 (both `@graphql-tools/utils`, separate major).
- [x] **233.** [[./233-pnpm-overrides-effective.md|security: make `pnpm.overrides` effective and clear transitive advisories]] — The `overrides:` block in `pnpm-workspace.yaml` is ignored by pnpm 9, so `shell-quote` (critical), `multer`, `axios`, `lodash`, `ws`, `js-yaml` and `body-parser` are still vulnerable; move the rules to `pnpm.overrides` in the root `package.json`, scoped where a blanket override is unsafe, and validate the whole monorepo. — Done via PR #281 (squash `67da0db8e`, 2026-12-12). Overrides moved to `pnpm.overrides` and scoped (`js-yaml`, `ws@^8`, `brace-expansion`, `zod@^4`); Nest `@nestjs/*` 11.2.12; audit high/critical 81 → 30 (frontend 33 → 18), all four criticals closed.
- [x] **234.** [[./234-app-astro-check.md|app: `astro check` clean + type-check in CI]] — 76 pre-existing strict-mode errors in 49 files (auth `fetchPolicy`, `unknown` catch, stale hand-written GraphQL models, `FormDataEntryValue`, over-strict form props, one-off bugs); add `astro check` to the Quality Gate after gql codegen. — Done via PR #284 (squash `ba0985bc2`, 2026-12-12). `astro check` 76 → 0 errors; auth helpers accept `fetchPolicy`, execution query selects `startAt`/`endAt`, stale hand-written models derived from query types, catch shadowing/FormData/form-prop bugs fixed; Quality Gate runs `pnpm --filter @kvads/app check` after gql codegen.
- [x] **235.** [[./235-app-a11y-lint.md|app: a11y lint + layout test]] — enable `plugin:astro/jsx-a11y-recommended` in the app, fix 93 errors (65 label associations, 22 placeholder anchors, 6 tabindex, 1 redundant alt), add the layout a11y contract to `test`. — Done via PR #285 (squash `7472b6f09`, 2026-12-13). `plugin:astro/jsx-a11y-recommended` enabled, 93 → 0 errors (65 label associations, 22 placeholder anchors → buttons, 5 tabindex, checkbox/icon names); `publicatiionId` typo fixed; layout a11y contract added to `test`.
- [x] **185.** [[./185-cms-tenant-scoping.md|cms-service tenant scoping (T1-CMS-1..2)]] — PR: `required organizationId` on Content/Plan/Publication, gateway→cms org metadata, org-filtered EdgeQL, org-scoped cache; merged in PR #228, local e2e 21/21.
- [x] **186.** [[./186-cms-scheduling.md|cms-service scheduling (T1-CMS-3)]] — Bull-only delayed publish/unpublish, full-date delay, deterministic job ids, restart-safe; order resenders restored on boot; merged in PR #230.
- [ ] **173.** [[./173-billing-migrations.md|Billing-service migration chain repair]] — в работе. Удалены bogus `00002–00004` с фейковыми хешами, `00005` перенумерована в `00002`; clean-DB `gel migrate` проверен. Prerequisite для billing resolver e2e.
- [x] **158.** [[./158-t2.1-telegram-own-e2e.md|T2.1 telegram own-method e2e (18 reachable endpoints)]] — Done via PR #195 (squash `5bf51e58e`, 2026-12-05). E2E 158/5/0; telegram-service wired into infra/ci; bot RPCs remain a follow-up.
- [x] **159.** [[./159-telegram-t1-closure.md|Telegram T1 closure (logs + tenant spoofing)]] — Done via PR #201 (squash `0f468591a`, 2026-12-06). Console payload logs removed; `createTelegramApp` org from JWT; e2e 165/5/0. Telegram gateway 70/100, 0 T1.
- [x] **160.** [[./160-telegram-bot-controller.md|Register telegram bot controller + list/count]] — Done via PR #202 (squash `0bffed7b6`, 2026-12-06). Bot RPCs reachable; 4 bot e2e tests; e2e 169/5/0.
- [x] **161.** [[./161-telegram-negative-e2e.md|Telegram gateway negative e2e]] — Done via PR #203 (squash `e8f10af9e`, 2026-12-06). 15 auth/validation negative tests; CI e2e green; gateway 72/100.
- [x] **162.** [[./162-telegram-channel-dto.md|Telegram channel DTO validation]] — Done via PR #204 (squash `6359cebf8`, 2026-12-06). Class-validator DTOs + 2 negative tests; gateway 75/100.
- [x] **163.** [[./163-telegram-permissions.md|Telegram permission model]] — Done via PR #205 (squash `364e306ee`, 2026-12-06). 8 Telegram permissions + guards + 403 tests; gateway 79/100.
- [x] **164.** [[./164-telegram-app-service.md|Telegram app service error helper + parseGRPCResponse]] — Done via PR #206 (squash `5aa00a1af`, 2026-12-06). Error helper, parseGRPCResponse, count=0 fix; gateway 83/100.
- [x] **165.** [[./165-telegram-channel-logs.md|Telegram channel log cleanup + deprecation headers]] — Done via PR #207 (squash `71b20a4dc`, 2026-12-06). **Telegram gateway 85/100 production-ready.**
- [x] **166.** [[./166-service-test-ci.md|Test CI coverage for billing/telegram-service]] — Done via PR #208 (squash `3f0680696`, 2026-12-06). Billing mocked tests + telegram filter spec now run in Quality Gate.
- [x] **167.** [[./167-telegram-service-unit.md|Telegram-service bot/post unit tests]] — Done via PR #209 (squash `bbc448a7d`, 2026-12-06). 15 unit tests; telegram-service 70/100.
- [x] **168.** [[./168-billing-service-ci.md|Billing-service Docker build in CI]] — Done via PR #210 (squash `d9bd2ed39`, 2026-12-06). Generated edgeql committed; image builds in matrix; idempotency bug fixed.
- [x] **169.** [[./169-remove-tracked-env.md|Remove tracked .env secrets from git]] — Done via PR #211 (squash `380b45951`, 2026-12-07). Six env files removed from index; ignore rules; keys rotating.
- [x] **170.** [[./170-telegram-provider-tests.md|Telegram-service provider tests + orgId validation]] — Done via PR #212 (squash `f10c6b21d`, 2026-12-07). 27 unit tests + OrganizationIdGuard; telegram-service 72/100.
- [x] **171.** [[./171-telegram-service-hardening.md|Telegram-service EdgeQL count + Bull job ids]] — Done via PR #213 (squash `4dbe1e908`, 2026-12-07). EdgeQL bot count, N+1 removed, deterministic Bull job ids; 74/100.
- [x] **172.** [[./172-telegram-grpc-health.md|Telegram-service gRPC health check]] — Done via PR #214 (squash `d61073cbf`, 2026-12-07). grpc.health.v1 Check + e2e probe; 75/100.
- [x] **102.** [[./102-cms-api-gateway-readiness.md|CMS API Gateway production-readiness]] — closed 2026-08-26. cms at 88/100, 0 T1 blockers, t3_backlog empty. 12 sub-PRs landed (PR #93-#104, #111, #119) + #152 (parseGRPCResponse) + #41 (AuditLog). Re-audit: `docs/audits/cms-honest-re-audit-2026-08-26.md`. 11pt gap to 99/100 is incremental hardening (Throttle/GQL §4, cms metrics §7, deps gate §10), not production-readiness blockers.
- [x] **103.** [[./103-telegram-api-gateway-readiness.md|Telegram API Gateway production-readiness]] — closed 2026-08-26. **Both scopes audited** (per `docs/telegram/ARCHITECTURE_CONCERNS.md` concern #3 expansion): api-gateway/telegram **41/100** (3 T1 blockers — T1-AG-1 CRITICAL: 3 REST controllers unauthenticated; T1-AG-2 HIGH: console.log leak; T1-AG-3 MEDIUM: legacy parseGRPCResponse import), telegram-service **58/100** (2 T1 blockers — T1-TS-1 HIGH: bot webhook stub; T1-TS-2 MEDIUM: proxy creds without Zod). Both ❌ NOT production-ready. Audit doc: `docs/audits/telegram-honest-audit-2026-08-26.md`. **Sub-PRs to follow**: #103.1 (T1-AG-1+3 — CRITICAL), #103.2 (T1-AG-2), #103.3 (T1-TS-1 decision), #103.4 (T1-TS-2), #103.5 (§9 e2e tests), #103.6 (permission naming), #103.7 (CMS data-sync mechanism research — also closes concern #3 leaf-service finding). e2e baseline 140/5/0 maintained.
- [x] **104.** [[./104-billing-api-gateway-readiness.md|Billing API Gateway production-readiness]] — Done via PRs #197–#200 (2026-12-06). Billing-gateway 45→87/100, production-ready, 0 open T1; webhook HMAC+IP+DTO, atomic replay protection, internal gRPC secret. T3: resolver negative e2e, domain helper, billing-service CI. Sibling of #102.
- [ ] **105.** [[./105-media-api-gateway-readiness.md|Media API Gateway production-readiness]] — **drift: not started**. PRODUCTION_READINESS.json has no media entry yet. Sibling of #102, smallest domain.
- [x] **107.** [[./107-create-grpc-service-readiness-checklist.md|Create gRPC service-readiness checklist]] — closed 2026-08-06. Created `docs/CHECKLISTS/SERVICE_READINESS.gRPC.md` with 6 gRPC-specific sections (16-21, totaling 20pt). For backend services: §1-15 re-weighted to 80pt + §16-21 = 20pt = 100pt. For api-gateway domains: §1-15 = 100pt, §16-21 N/A. Future audits of auth-service/cms-service/telegram-service/payment-service/billing-service use this checklist.
- [x] **108.** [[./108-frontend-readiness-checklist.md|Create frontend-readiness checklist]] — closed 2026-08-26. Created `docs/CHECKLISTS/FRONTEND_READINESS.md` (12 sections + T1 + T3, mirroring SERVICE_READINESS.md structure). Covers Astro-specific concerns: SSR/hydration strategy, Core Web Vitals (LCP/INP/CLS weighted highest at 12pt), CSP/HSTS, i18n, Telegram WebApp initData validation. Reference for future audits of `apps/frontend/{app,site,publications}/`.
- [x] **109.** [[./109-unify-grpc-service-patterns.md|Unify gRPC service patterns]] — closed 2026-08-26 via PR #152. Converted 10 `Observable+firstValueFrom` blocks → `parseGRPCResponse` across 3 active service files (order/reaction, order/payment, publication/provider/*). Removed local duplicate from common/helpers/index.ts (re-export from `@kvads/common-module`). `order/order.service.ts` skipped — only reference was in dead code (comment block). tsc clean, e2e 140/5/0 maintained. -56 LOC net.
- [x] **110.** [[./110-permission-naming-convention.md|Permission naming convention]] — done via 3 sub-PRs (PR #97 PERMISSIONS.md, PR #98 +5 cms perms, PR #119 api-gateway wiring). → [[./110-permission-naming-convention]]
- [x] **111.** [[./111-cms-api-gateway-final-7pts.md|Close the 7-pt gap on cms]] — done via 8 sub-PRs (PR #99-#104, #111, #119). cms 92 → 96. → [[./111-cms-api-gateway-final-7pts]]
- [x] **100.** [[./100-fix-dockerfile-builds.md|Fix pre-existing Dockerfile build bugs (rimraf missing + .npmrc not copied)]] — closed via PR #68 → `520e7cadb`. Two pre-existing bugs fixed: (A) `rimraf` missing from `libs/gql/devDependencies`, (B) `telegram-service/Dockerfile` missing `.npmrc` COPY. Both verified via local `docker build`. Bug C (stale error/loading refs) deferred to #101. → [[./100-fix-dockerfile-builds]]
- [x] **101.** [[./101-fix-gql-stale-error-loading-refs.md|Fix stale `error`/`loading` refs in libs/gql query helpers]] — closed via PR #69 → `ac3b97c07`. Removed vestigial `if (error)` / `if (!loading && data)` refs from 19 query helpers in `libs/gql/src/api/**/queries/*.ts`. Verified via `apps/frontend/app/Dockerfile` build pass. → [[./101-fix-gql-stale-error-loading-refs]]

## Done (drift fix 2026-08-26)

The following tasks were marked `[ ]` but already completed. Moved here after audit:

- [x] **27.** [[./27-cicd.md|CI/CD pipeline]] — done. `.github/workflows/`: build.yml, deploy.yml (commented, intentional), dev.yml, e2e.yml, push.yml, quality-gate.yml, readiness.yml, release.yml. Branch protection + auto-deploy structure in place. Production deploy step commented pending preprod env. → [[27. CI/CD]]
- [x] **64.** [[./64-dto-for-api-gateway.md|DTO for API Gateway]] — done. 72 DTO files across `apps/backend/api-gateway/src/{auth,cms}/**/dto/`. Auth has 7 resolvers with full DTO coverage (member/team/apikey/organization/account/invitation/customrole). Cms has 4 resolvers with 19 DTOs (plan/content/publication/order). Coverage matches per-resolver domain CRUD.
- [x] **67.** [[./67-fix-auth-e2e-tests.md|Fix auth e2e test failures]] — done. 14 e2e test files in `apps/backend/api-gateway/test/`. e2e baseline 140/5/0 maintained through 7 PR squash-merge wave (#148-#151 + #143 + #122 + #123-revert). No flakes observed except 1 known timing-sensitive test in `plan.e2e-spec.ts` "POST /plans/create returns 403" (passes isolated, flakes under parallel load — non-blocking).
- [x] **99.** [[./99-ci-e2e-pr-source.md|Fix CI e2e pipeline to use PR source]] — done. `.github/workflows/e2e.yml` accepts `tag` input (default `latest`). `.github/workflows/dev.yml` passes `tag: pr-${{ github.event.pull_request.number }}-${{ github.event.pull_request.head.sha }}` to both `build-pr-image` and `e2e` jobs. KNOWN_ISSUES #1 (CI e2e using pre-built `latest` image) is **resolved**. Note: GitHub Actions billing limit intermittently blocks CI runs (separate infra issue, not this task). → [[99-ci-e2e-pr-source]]
- [x] **112.** [[./112-readiness-cli-ci-gate.md|Production-Readiness CLI verifier + CI gate]] — done. `scripts/readiness-check.js` (CLI verifier, ~80 LOC) reads `docs/PRODUCTION_READINESS.json`, diffs HEAD vs origin/develop, exits non-zero on regression. Wired into `.github/workflows/readiness.yml` → `pnpm readiness:check:ci` step. Detects T1 regressions + score drops.→ [[./112-readiness-cli-ci-gate]]

- [x] **150.** [[./150-proxy-client-module.md|`proxy-client-module` (Strategy Pattern, MVP)]] — library MVP done 2026-08-18. 5 commits merged в develop через squash (`fe5fb0aae` Quality gates: lint clean, 30/30 jest tests, e2e green 140/5/0). Библиотека готова к DI consumption. Integration в telegram-service → [[./153-proxy-client-telegram-integration]]. → [[./150-proxy-client-module]]


## Done

- [x] **155.** [[./155-telegram-audit-closure.md|Telegram-service audit gap closure (DTO/Args `organizationId` mismatch)]] — Done via PR #186 (squash `dabad87ca`, 2026-12-05). E2E 140/5/0 (telegram included). PR-5/T2.1 → #158.
- [x] **156.** [[./156-ci-cost-optimization.md|CI/CD cost optimization]] — Done via PR #194 (squash `80909ad22`, 2026-12-05). Dynamic image matrix + changed-paths CI; first real run is #158.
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
