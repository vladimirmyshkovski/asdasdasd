# Production-Readiness Checklist for api-gateway domains

> Чеклист self-audit для каждого domain в `apps/backend/api-gateway/src/<domain>/` (например, `cms/`, `telegram/`, `billing/`, `media/`, `payment/`).
>
> **Происхождение:** Этот чеклист — производная от task #96 (auth production-readiness), которая провела audit для `src/auth/` (7 controllers, 32 метода, 12 sub-PR). Все пункты ниже — то, что было сделано в `auth/`, и должно быть проверено/применено в остальных доменах.
>
> **Способ применения:** для каждого домена, идущего в production, пройди по чеклисту. Каждый пункт = [DONE]/[TODO]/[N/A]. Не закрывайте домен как "production-ready" пока все [TODO] не станут [DONE] или [N/A с обоснованием].

---

---

## Tier System (added 2026-08-06)

Production-readiness items are grouped into 3 tiers. **T1 items are BLOCKING** (go/no-go regardless of score). **T2 items are SCORED** (the 15 sections below = 100pt). **T3 items are TRACKED** (post-production improvements, never block ship).

### T1: BLOCKING (not in 100pt score)

Items where failure = data breach, money loss, downtime, or auth bypass. **Each domain audit defines its own T1 list.** The audit doc (`docs/audits/<service>-honest-audit-<date>.md`) MUST call out T1 items with `severity` + `location` + `fix`. A domain is **NOT production-ready** if any T1 blocker is open, regardless of T2 score.

Universal T1 candidates (apply to most domains):

- **Critical CVE** in service deps (severity ≥ HIGH in production code path)
- **Auth bypass** on protected endpoints (e.g. `@Public()` without justification, missing `@UseGuards` on a `@Resolver`)
- **Secret in source/logs** (`process.env.JWT_SECRET` in `console.log`, hardcoded API keys, committed `.env`)
- **Data corruption risk**: missing idempotency on financial mutations, race condition in resource accounting
- **External webhook without signature verification** (HMAC, replay protection, IP whitelist)

Domain-specific T1 candidates (apply per audit):

- **billing**: webhook HMAC verify, decimal precision (no `float64` for money), `Idempotency-Key` on gRPC financial methods, no auth on resolver mutations
- **api-gateway**: CSP per-route, CORS allowlist in prod, body size limits per-route for upload endpoints
- **auth-service**: Organizations + Members permissions model must match `checkPermission` EdgeQL (Owner ≠ Admin role sub-permissions — known asymmetry, see [auth-honest-audit-2026-07-28.md](../audits/auth-honest-audit-2026-07-28.md))
- **frontend (Astro)**: SSR/hydration mismatch, i18n key collision, CSP violation in inline scripts

T1 items live in the JSON scoreboard under `domains[<name>].t1_blockers`. See `docs/PRODUCTION_READINESS.json` for the current state.

### T2: SCORED (the 15 sections below, 100pt total)

Threshold: **≥85 + T1 clean + §3 no `[TODO]`** = production-ready. Each section below contributes its weight to the total.

### T3: TRACKED (not scored, not blocking)

Items that improve the service but don't gate production. Tracked in the JSON scoreboard under `domains[<name>].t3_backlog`. Examples:

- Add audit log ([#41](../../TASKS/41-realizovat-auditlog.md), shared by auth + cms)
- Per-endpoint throttles on sensitive endpoints (§4 partial credit)
- `<service>/AGENTS.md` if missing (§13 partial credit)
- More e2e coverage beyond minimum negative tests
- OpenAPI schema migration to `@nestjs/swagger` v7 typed DTOs

T3 items are *post-production* improvements. Score them into `t3_backlog` for prioritization, but don't block ship.

---

- [ ] **User payload types.** Если domain читает `req.user`/`context.user`, есть типизированный `<Domain>UserPayload` interface (НЕ `any`). Смотри `src/auth/types/jwt-user.payload.ts` и `src/auth/types/api-key-user.payload.ts` как референс.
- [ ] **No `as any` / `@ts-ignore`.** В коде домена нет type suppression без комментария "почему нельзя типизировать".
- [ ] **gRPC request/response types.** Используются типы из `@kvads/proto/<domain>/*`, не самописные интерфейсы.
- [ ] **DTO response types.** Каждый контроллер/resolver имеет `XxxResponseDto` с явными полями. Нет `{ success: true, data: any }`.
- [ ] **Constants for error messages.** Если есть fallback вроде `'Unrecognized error'`, вынесен в `src/common/errors/constants.ts` (например, `UNRECOGNIZED_ERROR_MESSAGE`).

## 2. HTTP Infrastructure (REST-only domains)

- [ ] **Correlation ID propagation.** `correlationIdMiddleware` ставит `x-request-id` UUID, и gRPC-вызовы из этого домена пробрасывают его в metadata. Смотри `src/common/middleware/correlation-id.middleware.ts`.
- [ ] **Error mapping helper.** Домен имеет `<domain>.helper.ts` с `get<Domain>ServiceError()` — единая точка маппинга gRPC errors → HTTP exceptions. Смотри `src/auth/account/account.helper.ts`.
- [ ] **No try/catch in controllers.** Контроллеры доверяют `AllExceptionsFilter` для конвертации gRPC errors. Если в коде есть `try/catch`, он либо:
  - Ловит `HttpException` и реthrow (правильно), либо
  - Имеет комментарий "почему здесь нужно обработать специфично".
- [ ] **ValidationPipe whitelist.** `whitelist: true` + `forbidNonWhitelisted: true` — это в `main.ts` глобально. Если домен переопределяет pipe, проверить те же опции.
- [ ] **No mass-assignment vectors.** DTOs не принимают "лишние" поля. Особенно опасны `update` endpoints — проверь, что запрещены `id`, `createdAt`, `organizationId` в body.

## 3. Authorization

- [ ] **No stray `@Public()`.** Все `@Public()` декораторы имеют комментарий: "почему этот endpoint не требует auth". Смотри `src/auth/member/member.controller.ts:91` (getMember — публичный для team members без аккаунта).
- [ ] **PermissionGuard on admin endpoints.** Любой endpoint, изменяющий членство/роли/приглашения, имеет `@UseGuards(PermissionGuard) + @RequirePermission('PermissionName')`. Проверить:
  - Удаление (DELETE) сущностей
  - Изменение ролей
  - Создание/удаление приглашений
  - Transfer ownership
- [ ] **Permission naming convention.** Используется `Org<Action>`, `Team<Action>` etc. (e.g., `OrgRemoveMember`, `OrgChangeRoles`, `OrgInvite`). Проверить консистентность через `grep -rn "RequirePermission" src/`.
- [ ] **No auth bypass in resolvers.** GraphQL resolvers в домене проверяют `context.user` (или `GqlAuthGuard` если на module level).

## 4. Rate Limiting & Abuse

- [ ] **ThrottlerGuard coverage.** Global ThrottlerGuard (100 req/60s) покрывает все endpoints по умолчанию. Если какой-то endpoint должен быть исключён — `@SkipThrottle()` с комментарием "почему".
- [ ] **Per-endpoint limits для чувствительных endpoints.** Login, register, password reset, payment webhook — имеют `@Throttle({ default: { limit: 10, ttl: 60000 } })`.
- [ ] **No 401 amplification.** Неудачные auth попытки тоже считаются в throttle budget (не сбрасываются, не дают free retries).

## 5. Security Headers

- [ ] **helmet configured.** `helmet()` middleware подключён в `main.ts` bootstrap. Проверить, что идёт ПОСЛЕ `cors` (иначе CORS preflight ломается).
- [ ] **CORS allowlist.** `CORS_ALLOWED_ORIGINS` env var, не `*` в production.
- [ ] **Body size limit.** 50mb для upload endpoints, 1mb для остальных. Проверить, что `main.ts` применяет нужный лимит per-route если нужно.
- [ ] **No secrets in logs.** `process.env.JWT_SECRET`, `process.env.SENTRY_DSN` etc. не пишутся через `console.log` / `logger.log`. Проверить `grep -rn "process.env" src/`.

## 6. Input Validation

- [ ] **class-validator на DTOs.** Все `@Body()` параметры — DTO class с `@IsString()`, `@IsEmail()`, `@IsOptional()` etc. Не plain object interfaces.
- [ ] **Swagger @ApiProperty.** Каждое поле DTO имеет `@ApiProperty({ description, example, required })`.
- [ ] **Enum validation.** Если поле — enum (например, `Permission`), использовать `@IsEnum(SomeEnum)` а не `@IsString()`.
- [ ] **String length limits.** `@MaxLength(N)` на user-facing strings (prevent DB DoS).
- [ ] **No SQL/EdgeQL injection vectors.** Если домен строит EdgeQL query, проверить, что все user inputs параметризованы через `query<Domain>(...args)` (не string concat).

## 7. Error Handling & Observability

- [ ] **AllExceptionsFilter registered.** Глобально в `main.ts` (через `APP_FILTER` или `useGlobalFilters`).
- [ ] **CorrelationId в error response.** Каждый error response содержит `correlationId` для трассировки.
- [ ] **HTTP metrics для домена.** `HttpMetricsInterceptor` (глобальный) считает запросы per route pattern. Проверить, что domain не обходит interceptor (например, не использует `res.end()` напрямую).
- [ ] **Custom domain metrics (optional).** Если домен имеет специфические операции (e.g., "order.created"), зарегистрировать counter/histogram в `src/common/prometheus/metrics.module.ts` с префиксом `kvads_<domain>_*`.
- [ ] **Sentry capture.** Непредвиденные exceptions ловятся Sentry (через AllExceptionsFilter). Проверить, что домен не swallow'ит errors в `catch (e) {}`.

## 8. API Documentation (Swagger)

- [ ] **@ApiTags на контроллере.** Каждый контроллер имеет `@ApiTags('<domain>')`.
- [ ] **@ApiOperation на каждом методе.** Минимум `summary`, опционально `description`. Смотри `src/auth/account/account.controller.ts` как референс.
- [ ] **@ApiBearerAuth на защищённых методах/контроллерах.** Соответствующий security scheme: `JWT-auth` или `API-key` (зависит от guard).
- [ ] **@ApiResponse / @ApiOkResponse на каждом методе.** Явный `type: XxxResponseDto` или schema.
- [ ] **Swagger builds без warnings.** `pnpm --filter api-gateway start:dev` → `/api` показывает все endpoints без "No operations defined" warnings.

## 9. Testing

- [ ] **E2E test coverage.** Каждый domain controller имеет минимум 1 happy-path e2e test в `tests/e2e/<domain>.e2e-spec.ts`. Смотри `test/organization.e2e-spec.ts` как референс.
- [ ] **Permission negative tests.** Для каждого `@RequirePermission` endpoint — тест "user без permission получает 403".
- [ ] **Validation negative tests.** Для каждого DTO — тест с invalid body получает 400.
- [ ] **Auth negative tests.** Endpoints с `@UseGuards` — тест без токена получает 401.

## 10. Dependencies

- [ ] **package.json deps актуальны.** Если добавлял пакет — `pnpm install` обновил `pnpm-lock.yaml` (CI `pnpm install --frozen-lockfile` иначе упадёт).
- [ ] **Нет дубликатов `prom-client` / `helmet` etc.** Если домен использует пакет, уже зареганный в api-gateway root, не дублировать в `dependencies` (использовать peer dep).
- [ ] **No deprecated packages.** `pnpm audit` или ручная проверка.

## 11. Configuration

- [ ] **Config через env vars.** Hardcoded URLs/ports/timeouts — не в коде, а в `src/common/configs/<domain>.config.ts`.
- [ ] **Config schema validated.** Zod schema (`z.object({...})`) для всех env vars домена. Ошибка при старте если env var missing.
- [ ] **Defaults safe.** Default values в config — secure (e.g., `corsOrigin: false` если env var unset, а не `'*'`).

## 12. Architectural Patterns

- [ ] **Helpers, не дубли.** Если 2+ controller'а делают одинаковый error mapping — вынести в `<domain>.helper.ts`.
- [ ] **gRPC client через common-module.** Не создавать raw `@grpc/grpc-js` клиенты. Использовать `parseGRPCResponse()` и `getOptions()` из `@kvads/common-module`.
- [ ] **No business logic в resolvers.** Если домен GQL — resolver тонкий, делегирует в service. Service содержит логику.
- [ ] **No direct DB access из api-gateway.** api-gateway — фронт-сервис. DB queries — в backend services (auth/cms/etc.). Если в коде api-gateway есть `gel.query(...)` — refactor.
- [ ] **No API gateway → API gateway calls.** Если домену нужны данные другого домена, идти через gRPC в backend service, а не HTTP к `/api/<other-domain>/...`.

## 13. Documentation

- [ ] **AGENTS.md обновлён.** Если добавил новую подпапку/файл в `src/<domain>/`, обнови `apps/backend/api-gateway/AGENTS.md` (STRUCTURE, WHERE TO LOOK).
- [ ] **JSDoc на public methods.** Контроллеры и resolvers имеют краткое `@description` для Swagger.
- [ ] **Inline `// Reason:` для нетривиальных решений.** Особенно для: почему endpoint `@Public()`, почему custom throttle, почему этот guard пропускает.

## 14. Migration / Backward Compatibility

- [ ] **Breaking changes документированы.** Если изменил HTTP method (GET → POST), shape response, auth flow — все клиенты в репо обновлены (frontend/app, e2e tests).
- [ ] **No silent error swallowing.** Если endpoint раньше возвращал 200, а теперь 400 для invalid input — это breaking. Нужен deprecation period.
- [ ] **Deprecation markers.** Старые endpoints помечены `@Deprecated()` JSDoc + log warning при вызове.

## 15. CI & Quality Gates

- [ ] **Lint 0 errors.** `pnpm lint` проходит. Warnings — отдельный вопрос, обсуждаются.
- [ ] **Build clean.** `pnpm --filter api-gateway build` без ошибок.
- [ ] **E2E pass.** `pnpm test:e2e:local:teardown` — все тесты домена зелёные.
- [ ] **Lockfile sync.** `pnpm-lock.yaml` обновлён если менял deps. Проверить: `git status pnpm-lock.yaml` после `pnpm install`.

---

## Скоринг

| Section | Weight | Score |
|---------|--------|-------|
| 1. Type Safety | 8 | __/8 |
| 2. HTTP Infrastructure | 6 | __/6 |
| 3. Authorization | 12 | __/12 |
| 4. Rate Limiting | 5 | __/5 |
| 5. Security Headers | 6 | __/6 |
| 6. Input Validation | 8 | __/8 |
| 7. Error Handling & Observability | 7 | __/7 |
| 8. API Documentation | 6 | __/6 |
| 9. Testing | 10 | __/10 |
| 10. Dependencies | 4 | __/4 |
| 11. Configuration | 5 | __/5 |
| 12. Architectural Patterns | 8 | __/8 |
| 13. Documentation | 4 | __/4 |
| 14. Migration / Backward Compatibility | 6 | __/6 |
| 15. CI & Quality Gates | 5 | __/5 |
| **TOTAL** | **100** | **__/100** |

**Порог production-ready:** ≥85/100 (T2) + T1 чисто + §3 (Authorization) без `[TODO]`. See "Tier System" section above for T1/T2/T3 definitions. Machine-readable state lives in `docs/PRODUCTION_READINESS.json`.

---

## Как применять

1. Скопируй чеклист в PR description новой domain-readiness задачи: `Task #XXX: <Domain> API Gateway production-readiness`.
2. Заполни все `[ ]` → `[x]` или `[ ]` (TODO с обоснованием).
3. Score и список TODOs иди в PR body.
4. Если домен уже production-ready, добавь cross-reference: `Ref: #96 (auth reference)`.
5. После merge обнови `TASKS/INDEX.md` с задачей и score.

## История

- **2026-08-06** — добавлена Tier-секция (T1 BLOCKING / T2 SCORED / T3 TRACKED). Universal T1 candidates + domain-specific T1 candidates. JSON scoreboard spec → `docs/PRODUCTION_READINESS.json`.
- **2026-07-06** — чеклист создан на основе #96 (auth production-readiness). Score для `src/auth/` = 96/100 (TODO: 4/29 e2e skipped, audit logging через DB triggers — separate task).
