# Production-Readiness Checklist for backend gRPC microservices

> Чеклист self-audit для backend microservices в `apps/backend/<service>/` (например, `auth-service`, `cms-service`, `telegram-service`, `payment-service`, `billing-service`).
>
> **Происхождение:** Этот чеклист — **расширение** [`SERVICE_READINESS.md`](./SERVICE_READINESS.md) (15 секций, 100pt, для api-gateway domains) на 6 gRPC-specific секций (16-21, 20pt). Используется **вместе** с SERVICE_READINESS.md: для backend microservice считается сумма §1-15 (80pt, пересчитанные веса) + §16-21 (20pt) = 100pt.
>
> **Способ применения:** для каждого backend microservice, идущего в production, пройди по обоим чеклистам. Каждый пункт = `[DONE]` / `[TODO]` / `[N/A]` с обоснованием. Не закрывайте сервис как "production-ready" пока все `[TODO]` не станут `[DONE]` или `[N/A с обоснованием]`.

---

## Как scoring работает для backend services

**Backend gRPC microservice (например `billing-service/`):**
- §1-15 из [`SERVICE_READINESS.md`](./SERVICE_READINESS.md) — применяются с **пересчитанными весами** (сумма 80pt вместо 100pt)
- §16-21 из этого документа — добавляют **20pt**
- Total = 100pt, threshold ≥85 + T1 чисто (§3 из основного чеклиста + T1 items per audit)

**api-gateway domain (например `apps/backend/api-gateway/src/auth/`):**
- §1-15 как в основном чеклисте = 100pt (без пересчёта)
- §16-21 = **N/A** (api-gateway домен — это REST/GQL entry point, не gRPC handler; для него см. §12 в основном чеклисте)

**Пересчёт весов §1-15 для backend services** (80pt total):

| § | REST/GQL вес | gRPC вес | Δ |
|---|-------------|----------|---|
| 1. Type Safety | 8 | 6 | -2 (нет Swagger, но есть proto types) |
| 2. HTTP Infrastructure | 6 | 5 | -1 (нет HTTP endpoints обычно) |
| 3. Authorization | 12 | 12 | 0 (BLOCKING, всегда актуален) |
| 4. Rate Limiting | 5 | 4 | -1 (gRPC throttling через envoy/grpc-proxy, не @Throttle) |
| 5. Security Headers | 6 | 4 | -2 (нет HTTP server → нет headers; но есть webhook security в §17) |
| 6. Input Validation | 8 | 6 | -2 (proto schemas, но нет DTO class-validator) |
| 7. Error Handling | 7 | 6 | -1 (gRPC error envelope, не HTTP AllExceptionsFilter) |
| 8. API Documentation | 6 | 4 | -2 (proto files, не Swagger) |
| 9. Testing | 10 | 8 | -2 (unit/integration, не e2e супертест) |
| 10. Dependencies | 4 | 3 | -1 (меньше deps, чем api-gateway) |
| 11. Configuration | 5 | 4 | -1 (env vars, но меньше чем api-gateway) |
| 12. Architectural Patterns | 8 | 7 | -1 (cross-module DI, no business in handler) |
| 13. Documentation | 4 | 3 | -1 (AGENTS.md обязателен) |
| 14. Migration / BC | 6 | 4 | -2 (gel migrations, но нет BC concerns как в REST) |
| 15. CI & Quality Gates | 5 | 4 | -1 (build + tests, но lint/build check различается) |
| **§1-15 subtotal** | **100** | **80** | |

**Добавляют §16-21 (20pt total) — см. этот документ.**

---

## Tier system reminder

T1 BLOCKING / T2 SCORED / T3 TRACKED определены в [`SERVICE_READINESS.md`](./SERVICE_READINESS.md#tier-system-added-2026-08-06). Для backend services T1 items включают специфичные для gRPC риски (см. §17 webhook signature, §18 financial precision, §19 queue idempotency). Audit doc должен явно перечислить T1 items с severity + location + fix.

---

## 16. gRPC handler hygiene

- [ ] **Error envelope (NOT_FOUND vs UNKNOWN).** Service handlers throw typed errors (например, `RpcException` или gRPC status codes), не plain `throw new Error()`. Default NestJS поведение конвертит `Error` в gRPC status `UNKNOWN` (13) — клиенты не могут отличить "not found" от "internal error".
- [ ] **No business logic в controller.** gRPC controller (`*.controller.ts` implements `XServiceController`) — тонкий: `request.foo → service.handleFoo(request.foo) → response`. Вся логика в service.
- [ ] **try/catch wrapping на каждом gRPC handler.** Каждый handler либо (a) доверяет service бросать typed exceptions, либо (b) имеет явный try/catch с переводом в gRPC status. Проверить: `grep -rn "throw new Error" apps/backend/<service>/src/`.
- [ ] **RpcExceptionFilter (или эквивалент) зарегистрирован.** NestJS `@Catch()` фильтр для конвертации domain exceptions → gRPC status codes (`NOT_FOUND`=5, `INVALID_ARGUMENT`=3, `UNAUTHENTICATED`=16, `PERMISSION_DENIED`=7, `INTERNAL`=13).
- [ ] **No raw `@grpc/grpc-js` client code.** Если service вызывает другие services — через `parseGRPCResponse()` + `getOptions()` из `@kvads/common-module`, не raw gRPC stubs. (В api-gateway: см. §12 в основном чеклисте.)
- [ ] **Health endpoint для gRPC сервиса.** Отдельный gRPC health check (например, `grpc.health.v1.Health.Check`) или Terminus HTTP `/health` если есть HTTP listener. Используется k8s livenessProbe.

## 17. Webhook signature

- [ ] **HMAC signature verification на external webhooks.** Если service принимает webhooks от внешних систем (NowPayments, Stripe, Telegram Bot API, GitHub) — verify HMAC signature перед обработкой. Spec per provider: NowPayments uses `x-nowpayments-signature`, Stripe uses `Stripe-Signature`, etc.
- [ ] **No `verifyWebhookSignature = () => true` stub.** Частая copy-paste ошибка из boilerplate. Audit: `grep -rn "verifyWebhookSignature.*return true\|verifyWebhookSignature.*TODO" apps/backend/<service>/src/`.
- [ ] **IP whitelist для webhook endpoints** (если provider публикует их IPs). Пример: Stripe webhook IPs.
- [ ] **Replay protection.** Используется nonce/timestamp внутри HMAC payload (provider-specific pattern). Пример: Stripe's `t=`, `v1=` headers.
- [ ] **Constant-time HMAC сравнение.** `crypto.timingSafeEqual()` в Node, не `===`. Timing attack vector если используется plain string comparison.

## 18. Financial precision

- [ ] **int64 cents для денег, не float64.** Все monetary поля (`priceUsdCents`, `amountCents`, `escrowAmountCents`, `platformFeeCents`) — `int64` в esdl, `int64` cents в proto, integer arithmetic в TS. НЕ `float64`/`number`/`decimal` без явного обоснования.
- [ ] **Audit: `grep -rn "float64\|float32" apps/backend/<service>/dbschema/`.** Любое `float64` для денег — T1 BLOCKING (rounding errors compound).
- [ ] **Нет `Math.floor(total * 0.05)` для fee/commission.** Если fee = percentage — integer arithmetic: `Math.floor(total * 5 / 100)`. Или `decimal.js` если true decimal precision требуется.
- [ ] **proto field для crypto amounts.** `int64 pay_amount = N;` в proto (cents) или `string` если нужны >8 decimals (crypto). НЕ `float`/`double`.
- [ ] **Test: money не теряется на round-trip.** `100 cents + 50 cents = 150 cents` (int math), не `99.99999...`.

## 19. Queue idempotency

- [ ] **Bull jobs have unique `jobId`.** При retry/replay job с тем же `jobId` не должен дублировать side effects. `@Process({ name: 'foo' })` + `job.id` из job data, не auto-generated UUID.
- [ ] **Retry/backoff configured.** `@OnQueueFailed` + `attempts: N, backoff: { type: 'exponential', delay: 60000 }`. Не infinite retries без DLQ.
- [ ] **Dead-letter queue (DLQ) для failed jobs.** `failedJobs` retention, alert на DLQ depth > 0.
- [ ] **Idempotency key для financial operations.** `CheckAndConsumeResource`, `LockEscrowFunds`, `ReleaseEscrowFunds`, `CreateInvoice` — все финансовые gRPC методы должны принимать `idempotency_key` (metadata) и проверять его в ledger перед действием.
- [ ] **Audit: `grep -rn "@Processor" apps/backend/<service>/src/`.** Если Bull настроен в `app.module.ts` но нет `@Processor` — dead dep (см. billing-service audit 2026-08-06).

## 20. Database-per-Service isolation

- [ ] **Service schema не импортирует другие сервисы.** Проверить: `grep -rn "auth::\|cms::\|telegram::\|payment::\|billing::" apps/backend/<service>/dbschema/`. Если находятся — нарушение Database-per-Service.
- [ ] **Cross-service ссылки через UUID, не FK.** `organization: uuid` (хранится локально), не `link organization: auth::Organization`.
- [ ] **Database name в `gel.config.ts` уникален.** Каждый сервис: своя Gel database (`gel-auth`, `gel-cms`, `gel-telegram`, `gel-billing`). Проверить в deploy config.
- [ ] **Миграции не редактируют чужие schemas.** `gel migration create --schema-dir=apps/backend/<service>/dbschema/migrations/`. Не править миграции других сервисов.

## 21. Multi-tenancy safety

- [ ] **Все queries фильтруют по `organizationId`.** Audit: для каждого EdgeQL query в `dbqueries/` — есть `organization_id` filter. Если есть query без org filter — потенциальный cross-tenant data leak.
- [ ] **gRPC methods принимают `organizationId` из request.** Не из JWT/Auth context (нет JWT в inter-service RPC). Auth enforcement — на api-gateway layer, не на microservice.
- [ ] **No "global" queries.** Если есть `getAllBillingPlans()` — должен принимать `organizationId` фильтр. Иначе organization-A может видеть данные organization-B.
- [ ] **Integration test для org isolation.** Создать 2 org, attempt cross-org access, expect 403/404. Pattern: `apps/backend/<service>/test/multi-tenant.e2e-spec.ts` (создать если отсутствует).

---

## Скоринг для backend services

| Section | Weight |
|---------|--------|
| 1. Type Safety (из основного чеклиста) | 6 |
| 2. HTTP Infrastructure | 5 |
| 3. Authorization (BLOCKING) | 12 |
| 4. Rate Limiting | 4 |
| 5. Security Headers | 4 |
| 6. Input Validation | 6 |
| 7. Error Handling | 6 |
| 8. API Documentation | 4 |
| 9. Testing | 8 |
| 10. Dependencies | 3 |
| 11. Configuration | 4 |
| 12. Architectural Patterns | 7 |
| 13. Documentation | 3 |
| 14. Migration / BC | 4 |
| 15. CI & Quality Gates | 4 |
| 16. gRPC handler hygiene | 6 |
| 17. Webhook signature | 4 |
| 18. Financial precision | 4 |
| 19. Queue idempotency | 3 |
| 20. Database-per-Service | 1 |
| 21. Multi-tenancy safety | 2 |
| **TOTAL** | **100** |

**Порог production-ready:** ≥85/100 + T1 чисто + §3 (Authorization) без `[TODO]`. T1 items определены per-audit (см. Tier system в основном чеклисте).

---

## Как применять

1. Скопируйте чеклист в PR description новой domain-readiness задачи: `Task #XXX: <Service> gRPC production-readiness`.
2. Заполните все `[ ]` → `[x]` или `[ ]` (TODO с обоснованием).
3. Score и список TODOs идите в PR body.
4. Если сервис уже production-ready, добавьте cross-reference: `Ref: #107 (gRPC checklist pattern)`.

## Скоринг для api-gateway domains (напоминание)

api-gateway domain (например `apps/backend/api-gateway/src/auth/`): используется **только** [`SERVICE_READINESS.md`](./SERVICE_READINESS.md) (15 секций, 100pt). §16-21 из этого документа помечаются `[N/A]` — gRPC handler hygiene, webhook signature, financial precision etc. не применимы к api-gateway (это REST/GQL entry point, не gRPC backend).

## История

- **2026-08-06** — чеклист создан на основе TASKS/107 (`docs/audits/billing-honest-audit-2026-08-06.md` flagged gRPC-specific gaps as supplementary; теперь вынесены в formal checklist). Пересчёт весов §1-15: 100pt → 80pt, добавлены §16-21 = 20pt, total 100pt для backend services. api-gateway domains unaffected.
- **Pre-existing** — billing-service audit 2026-08-06 использовал api-gateway чеклист как proxy и flag'нул gRPC-specific issues в supplementary table (см. `docs/audits/billing-honest-audit-2026-08-06.md` → "gRPC-specific observations"). Теперь эти issues formalized в §16-21 этого чеклиста.
