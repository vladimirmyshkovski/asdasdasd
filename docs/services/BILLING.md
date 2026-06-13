# Billing Service

> **Status: IMPLEMENTED.** Сервис реализован и интегрирован. Boilerplate скопирован с telegram-service, gRPC порт 4005, HTTP webhook на 4006. Все 7 RPC методов, 7 Gel типов, 17 EdgeQL запросов реализованы. NowPayments интеграция для крипто-инвойсов. API Gateway: gRPC client + GraphQL resolvers. Docker compose: local (infra/local) + production (infra/development). Payment-service (с кастодиальными кошельками на wagmi/viem) использоваться не будет — для депозитов достаточно **NowPayments** (агрегатор).

## Description

Изолированный микросервис центральной экономики платформы. Полностью независим от `auth-service`, `cms-service`, `telegram-service`. Спроектирован по принципу финтех-систем (Uber, AWS Metering, букмекерские движки) с высокой частотой транзакций и строгой консистентностью.

## Ключевые обязанности

- **Resource Buckets (Кошельки ресурсов):** учёт лимитов (CMS посты, группы, API-запросы) как токенов с ограниченным сроком действия
- **Ledger (Финтех-журнал):** append-only журнал транзакций для аудита и неизменяемости
- **Hybrid Billing:** координация фиксированных подписок + Pay-as-you-go + Escrow (для P2P биржи лайков)
- **Invoice Processing:** интеграция с NowPayments (крипта) и Stripe (фиат) для депозитов

## Отношения с другими сервисами

```
                     ┌──────────────────────┐
                     │   billing-service    │
                     │   (изолированный)    │
                     └──────────────────────┘
                          ▲       ▲     ▲
                          │       │     │
                  gRPC   │       │     │  gRPC
                          │       │     │
       ┌──────────────────┘       │     └──────────────────┐
       │                          │                          │
   api-gateway               cms-service              telegram-service
   (proxy все                (CheckAndConsume          (потенциально для
    запросы)                 Resource при              task-related
                             публикации)              операций)
```

**Прямого обращения из auth/telegram/cms в payment НЕТ.** Деньги не должны смешиваться с бизнес-логикой.

## Technology Stack

- **Framework:** NestJS (gRPC микросервис)
- **Database:** Gel (`gel-billing` — независимый инстанс, Database-per-Service)
- **Cache & Hot Path:** Redis (HINCRBY для atomic counters)
- **Queues:** BullMQ (batched async writes)
- **External APIs:** NowPayments (крипто-инвойсы), Stripe (фиат, на будущее)
- **Crypto:** **НЕ используем** кастодиальные кошельки или viem/wagmi. Депозиты идут через **NowPayments** (агрегатор управляет адресами). Для внутреннего учёта (Escrow, P2P переводы между пользователями) — только реляционная логика в Gel. Если в будущем понадобится on-chain логика (например, вывод средств), будем использовать viem + @noble/curves (минимальный stack, без wagmi).
- **Observability:** PostHog (бизнес-аналитика), Prometheus + Grafana (инженерный мониторинг)
- **Transport:** gRPC (с auth/cms/telegram/api-gateway)

## Database Schema (Gel/EdgeDB)

> **Принцип Database-per-Service:** у `billing-service` собственная БД `gel-billing`. Никаких Foreign Keys к схемам других сервисов. Все связи — по `organization: uuid` (UUID хранится в `auth-service`).

```edsl
module default {
    scalar type TransactionType extending enum<Deposit, PackagePurchase, Usage, EscrowLock, EscrowRelease, Earned>;
    scalar type ResourceType extending enum<USD, CmsGroups, CmsPosts, SearchApiRequests>;
    scalar type BillingPeriod extending enum<Monthly, Yearly>;
    scalar type InvoiceStatus extending enum<Created, Confirmed, Canceled, Expired>;

    # Точный учёт денег (Crypto/Fiat) для избежания ошибок округления
    type PaymentCurrency {
        required chainId: str;
        required decimalPlaces: int32;
        index on (.chainId);
    }

    type PaymentAmount {
        required value: decimal;
        required link currency: PaymentCurrency;
    }

    # Справочник тарифных сеток (задаётся через админку)
    type BillingPlan {
        required name: str;
        required product_type: str;  # "CMS", "API"
        required amount: PaymentAmount;
        required period: BillingPeriod;
        required is_public: bool { default := true };
        multi link features := .<plan[is PlanFeature];
    }

    type PlanFeature {
        required link plan: BillingPlan;
        required resource_type: ResourceType;
        required volume: int32;
    }

    # Текущие кошельки лимитов организации (O(1) снимок для скорости)
    type OrganizationResourceWallet {
        required organization: uuid;
        required resource_type: ResourceType;
        required available_amount: decimal;
        required locked_amount: decimal { default := 0 };
        property expires_at: datetime;
        index on (.organization);
        index on (.resource_type);
        constraint exclusive on ((.organization, .resource_type, .expires_at));
    }

    # Сердце биллинга — append-only журнал для истории и аудита
    type TransactionLedger {
        required organization: uuid;
        required type: TransactionType;
        required resource_type: ResourceType;
        required amount: decimal;
        required created_at: datetime { default := datetime_current() };
        link related_task -> Task;
        link related_invoice -> PaymentInvoice;
        index on (.organization);
    }

    # Биржа заданий с Escrow
    type Task {
        required organization: uuid;
        required target_tg_id: int64;
        required resource_type: ResourceType;
        required total_budget: decimal;
        required cost_per_action: decimal;
        required total_actions_required: int32;
        property actions_completed: int32 { default := 0 };
    }

    # Внешние инвойсы (NowPayments / Stripe)
    type PaymentInvoice {
        required organization: uuid;
        required status: InvoiceStatus { default := InvoiceStatus.Created };
        required amount: PaymentAmount;
        required address: str;
        required privateKey: str;  # Шифруется AES-256 на уровне NestJS
        link related_plan: BillingPlan;
        index on (.address);
        index on (.organization);
    }
}
```

## gRPC API (billing.proto)

```protobuf
syntax = "proto3";
package billing;

service BillingService {
  rpc CheckAndConsumeResource (ResourceRequest) returns (ResourceResponse);
  rpc LockEscrowFunds (EscrowRequest) returns (EscrowResponse);
  rpc ReleaseEscrowFunds (PayoutRequest) returns (PayoutResponse);
  rpc CreateInvoice (InvoiceRequest) returns (InvoiceResponse);
  rpc ActivatePlan (ActivationRequest) returns (ActivationResponse);
  rpc GetWallet (WalletRequest) returns (WalletResponse);
  rpc GetLedger (LedgerRequest) returns (LedgerResponse);
}

message ResourceRequest {
  string organization_id = 1;
  string resource_type = 2;  // "CmsPosts", "SearchApiRequests", etc.
  int32 amount = 3;
}

message ResourceResponse {
  bool allowed = 1;
  string charging_mode = 2;  // "PACKAGE", "PAY_AS_YOU_GO", "DENIED"
  string reason = 3;
}

message EscrowRequest {
  string organization_id = 1;
  string task_id = 2;
  string resource_type = 3;  // USD или ресурс
  decimal total_amount = 4;
}

message EscrowResponse {
  bool locked = 1;
  string escrow_transaction_id = 2;
}

message PayoutRequest {
  string task_id = 1;
  string executor_id = 2;  // user_id исполнителя
  decimal amount = 3;
  decimal platform_fee = 4;
}

message PayoutResponse {
  bool paid = 1;
  string payout_transaction_id = 2;
}

message InvoiceRequest {
  string organization_id = 1;
  string plan_id = 2;  // optional — для покупки конкретного тарифа
  decimal amount = 3;
  string pay_currency = 4;  // "usdttrc20", "btc", "eth"
}

message InvoiceResponse {
  string invoice_id = 1;
  string pay_address = 2;
  decimal pay_amount = 3;
  string payment_id = 4;
}

message ActivationRequest {
  string organization_id = 1;
  string plan_id = 2;
}

message ActivationResponse {
  string subscription_id = 1;
  repeated GrantedResource granted = 2;
}

message GrantedResource {
  string resource_type = 1;
  int32 volume = 2;
  int64 expires_at_unix = 3;
}

message WalletRequest {
  string organization_id = 1;
  repeated string resource_types = 2;
}

message WalletResponse {
  repeated WalletEntry entries = 1;
}

message WalletEntry {
  string resource_type = 1;
  decimal available_amount = 2;
  decimal locked_amount = 3;
  int64 expires_at_unix = 4;
}

message LedgerRequest {
  string organization_id = 1;
  int64 from_unix = 2;
  int64 to_unix = 3;
  int32 limit = 4;
}

message LedgerResponse {
  repeated LedgerEntry entries = 1;
}

message LedgerEntry {
  string id = 1;
  string type = 2;
  string resource_type = 3;
  decimal amount = 4;
  int64 created_at_unix = 5;
  string related_task_id = 6;
  string related_invoice_id = 7;
}
```

## Архитектура списаний: гибрид Redis (hot) + Gel (cold)

**Проблема:** синхронный gRPC в `billing-service` + транзакция в Gel на КАЖДЫЙ HTTP-запрос к API не масштабируется.

**Решение:** асинхронные пакетные списания через Redis + BullMQ.

```
[ B2B Клиент ] ──HTTP─► [ api-gateway ] ──► [ Ответ мгновенно ]
                              │
                  (2) HINCRBY в Redis (атомарно, микросекунды)
                              │
                              ▼
                    [ BullMQ Queue ]
                    "Org_X потратила 500 запросов"
                              │
                  (3) Раз в 1-5 минут
                              ▼
                    [ billing-service worker ]
                              │
                  (4) Одна атомарная транзакция в Gel
                              │
                              ▼
                    [ OrganizationResourceWallet ]
```

### Redis cache structure

```
Ключ: "billing:limits:{organization_id}"
Поля:
  - "CmsGroups": 5
  - "CmsPosts": 80
  - "SearchApiRequests": 4500
  - "USD": 50.00
TTL: равно expires_at самого "скоро-протухающего" кошелька организации
```

### Atomic Redis Lua (api-gateway interceptor)

```lua
-- Атомарно уменьшаем счётчик, проверяя что >= 0
local remaining = redis.call('HINCRBY', KEYS[1], ARGV[1], -ARGV[2])
if remaining >= 0 then
  return {1, 'PACKAGE', remaining}  -- лимит в пакете
end
-- Пакет пуст, проверяем Pay-as-you-go
redis.call('HINCRBY', KEYS[1], ARGV[1], ARGV[2])  -- откатываем
local usd = tonumber(redis.call('HGET', KEYS[1], 'USD'))
local cost = tonumber(ARGV[3])  -- цена за действие
if usd and usd >= cost then
  redis.call('HINCRBYFLOAT', KEYS[1], 'USD', -cost)
  return {1, 'PAY_AS_YOU_GO', 0}
end
return {0, 'DENIED', 0}
```

### Async worker (billing-service)

Раз в минуту (или при накоплении 1000 событий) воркер агрегирует события в один EdgeQL запрос:

```edgeql
# Батчевое списание (массив {org, resource, qty})
with raw_data := array_unpack(<array<tuple<org: uuid, res: str, qty: decimal>>>$batch)
for item in raw_data do (
    update OrganizationResourceWallet
    filter .organization = item.org and .resource_type = <ResourceType>item.res
    set { available_amount := .available_amount - item.qty }
);

# Параллельно пишем лог
with raw_data := array_unpack(<array<tuple<org: uuid, res: str, qty: decimal>>>$batch)
for item in raw_data do (
    insert TransactionLedger {
        organization := item.org,
        type := TransactionType.Usage,
        resource_type := <ResourceType>item.res,
        amount := -item.qty
    }
);
```

## Crypto approach: NowPayments (не кастодиальные кошельки)

> **Ключевое решение:** изначально `payment-service` разрабатывался под **кастодиальные кошельки** — мы генерируем keypair, держим private key, пользователи отправляют USDT на наш адрес, мы отслеживаем транзакции и пополняем баланс. **Этот подход ОТКЛОНЁН в пользу NowPayments** по причинам:

| Аспект | Кастодиальные (старая идея) | NowPayments (новый подход) |
|--------|---------------------------|--------------------------|
| Безопасность | Должны хранить private keys → KYC + compliance + риск взлома | Не храним ничего — aggregator генерирует адреса per-invoice |
| Мастер-ключи | Нужны для каждой транзакции | Не нужны |
| Compliance | Лицензия на custody в каждой юрисдикции | Агрегатор берёт на себя |
| Юзабилити | Пользователь должен вручную копировать адрес | UI получает QR/ссылку автоматически |
| Поддержка токенов | Сами добавляем | Агрегатор поддерживает ~200 токенов |
| API | Сами следим за блокчейном | Webhook от aggregator |
| KYC/AML | Сами проводим | Aggregator + его провайдеры |
| Юридическая ответственность | Полностью на нас | На aggregator |

**Вывод:** для MVP и далее NowPayments — правильный выбор. Кастодиальные кошельки оставлены в `payment-service` как legacy (и то — на pre-existing костылях с wagmi/ox), но **billing НЕ будет их использовать**.

### Когда viem может понадобиться

В будущем, **если** потребуется:
- **Withdraw** (вывод средств) на внешние кошельки пользователей
- **On-chain Escrow** (деньги реально на смарт-контракте, а не в нашей БД)
- **NFT/Token-gating** для специальных фич

Тогда используем **минимальный stack:** `viem` + `@noble/curves`, **БЕЗ** `wagmi`. (Wagmi не нужен — это React-хуки, мы server-side.)

> **См. также:** `docs/services/PAYMENT.md` для текущего состояния payment-service (с wagmi/ox проблемами).

### Webhook flow

```
[ NowPayments ] ──(POST /webhook с подписью)──► [ API Gateway ] ──(gRPC)──► [ billing-service ]
                                                                          │
                                                                          ▼
                                                            1. verifyWebhookSignature(rawBody, xIpnSignature)
                                                            2. Atomic transaction в Gel:
                                                               - upsert PaymentInvoice (idempotency on payment_id)
                                                               - update OrganizationResourceWallet (+amount)
                                                               - insert TransactionLedger (type: Deposit)
```

**Идемпотентность** — `unless conflict on .payment_id` в Gel гарантирует, что повторный webhook от NowPayments (сетевой сбой) не задвоит баланс.

**Подпись** — HMAC-SHA512 от IPN Secret. Если signature не совпадает — webhook игнорируется (защита от fraud).

## Три состояния средств

| Состояние | Описание |
|-----------|----------|
| `Available Amount` | Доступно для списания / биржи / вывода |
| `Locked Amount` | Заблокировано (Escrow) под активные задачи на бирже |
| `Expires At` | Дата "протухания" (конец расчётного месяца тарифа) |

**Правило:** `Actual Balance = Available + Locked`. Списывать можно только из `Available`.

## Миграция из payment-service (план)

**Текущее состояние:** `payment-service` уже существует и имеет крипто-инвойсы + wagmi/ox (с pre-existing проблемами). Использует Gel, Redis, Bull.

**Возможные стратегии миграции:**

1. **Полный перенос:** создать `billing-service` с нуля, перенести Gel-схему (PaymentCurrency, PaymentAmount) и код крипто-инвойсов, удалить `payment-service`.
2. **Параллельное сосуществование:** оставить `payment-service` для узких крипто-задач (waggeri/ox биржа лайков), `billing-service` для тарифов и Pay-as-you-go.
3. **Стратегия выберется позже**, в зависимости от фактического использования.

> **См. также:** `docs/services/PAYMENT.md` для текущего состояния payment-service.

## Build & Run (planned)

- **Build:** `nest build --config tsconfig.build.json`
- **Output:** `dist/main.js` (flat — следуя конвенции)
- **Start:** `node dist/main`
- **gRPC Port:** 4005 (следующий свободный после payment 4004)
- **Database:** `gel-billing` (новый инстанс в docker-compose)

## Преимущества архитектуры

- **Линейная масштабируемость:** API Gateway работает на скоростях Redis, БД не участвует в hot path
- **Race Condition protection:** атомарный `HINCRBY` не даёт потратить больше, чем есть
- **Отказоустойчивость:** если Gel упадёт на обслуживание, пользователи не заметят — воркер запишет batch при подъёме
- **Простой аудит:** один запрос к `TransactionLedger` показывает всю историю платежей
- **Финтех-строгость:** append-only ledger + атомарные транзакции Gel = математически точный учёт

## Guards: лимиты ресурсов и валидация действий

> **Ключевой вопрос:** как запретить пользователю создать 6-й план публикаций, если в тарифе разрешено только 5? Как засчитать 1000 API вызовов?

### Архитектура Guard'ов

```
[ Frontend ] → [ api-gateway / Interceptor ]
                       │
                       ▼
            ┌──────────────────────┐
            │  Redis Lua atomic     │ ← шаг 1: HINCRBY мгновенно
            │  HINCRBY / HGET        │   (микросекунды, не трогает БД)
            └──────────────────────┘
                       │ если allowed
                       ▼
            ┌──────────────────────┐
            │  BullMQ Queue         │ ← шаг 2: записать событие
            │  "track-usage"        │   использования (async)
            └──────────────────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │  billing-service      │ ← шаг 3: батч раз в 1-5 мин
            │  Worker                │   одна атомарная транзакция в Gel
            └──────────────────────┘
```

### Двухуровневая валидация (auth + billing)

**Уровень 1: Permissions (auth-service)** — может ли пользователь **принципиально** сделать это действие?

```typescript
// В cms-service: PlansGuard
@Injectable()
export class CanCreatePlanGuard implements CanActivate {
  constructor(
    private authClient: ClientGrpc,  // → auth-service
    private billingClient: ClientGrpc,  // → billing-service
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const user = await this.authClient.getCurrentAccount({ authToken: req.cookies['edgedb-auth-token'] });
    // auth-service проверяет: есть ли у пользователя Permission.CmsPostCreate
    // (через CustomRole)
    if (!user.permissions.includes('CmsPostCreate')) {
      throw new ForbiddenException('No CmsPostCreate permission');
    }
    return true;
  }
}
```

**Уровень 2: Limits (billing-service)** — есть ли у пользователя **достаточно ресурсов** в текущем тарифе?

```typescript
// В api-gateway: RateLimitInterceptor (или Guard)
@Injectable()
export class RateLimitInterceptor implements NestInterceptor {
  constructor(
    @Inject('REDIS') private redis: Redis,
  ) {}

  async intercept(ctx: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const orgId = ctx.switchToHttp().getRequest().orgId;
    const resource = 'CmsPosts';  // определяется по эндпоинту
    const redisKey = `billing:limits:${orgId}`;

    // 1. Атомарно уменьшаем счётчик
    const remaining = await this.redis.hincrby(redisKey, resource, -1);

    if (remaining >= 0) {
      // Есть в тарифе → пушим событие для eventual списания
      await this.billingQueue.add('track-usage', { orgId, resource, amount: 1 });
      return next.handle();
    }

    // 2. Тариф пуст → проверяем Pay-as-you-go (USD-баланс)
    await this.redis.hincrby(redisKey, resource, 1);  // откатываем
    const usdBalance = await this.redis.hget(redisKey, 'USD');
    const cost = getPayAsYouGoPrice(resource);  // напр. $0.05 за пост

    if (usdBalance >= cost) {
      await this.redis.hincrbyfloat(redisKey, 'USD', -cost);
      await this.billingQueue.add('track-usage', { orgId, resource: 'USD', amount: cost });
      return next.handle();
    }

    throw new HttpException('Resource Exhausted', HttpStatus.TOO_MANY_REQUESTS);
  }
}
```

### Двухуровневая защита (Race Conditions + Audit)

1. **Permissions (sync через gRPC к auth-service):** "Можно ли вообще?" — быстрый ответ, кешируется в Redis
2. **Limits (sync через Redis Lua):** "Есть ли ресурсы?" — мгновенно, без обращения к БД
3. **Async tracking (через BullMQ):** "Запиши что было использовано" — для eventual consistency в Gel

**Ключевая идея:** пользователь **никогда** не сможет превысить лимит, потому что:
- Redis `HINCRBY` атомарен — даже 1000 параллельных запросов не пройдут через 0
- Если 1) Permission нет — gRPC error 403 **до** проверки лимита
- Если 2) Лимит 0 и Pay-as-you-go баланс 0 — 429 Too Many Requests

### Конкретные примеры Guards в каждом сервисе

| Сервис | Guard | Что проверяет |
|--------|-------|---------------|
| **api-gateway** | `JwtAuthGuard` | Есть ли валидный JWT, получаем Account |
| **api-gateway** | `OrgMemberGuard` | Является ли пользователь членом организации (для `orgId` в URL) |
| **api-gateway** | `RateLimitInterceptor` | Не превышены ли лимиты (Redis Lua) |
| **api-gateway** | `GqlAuthGuard` | Для GraphQL endpoints — обёртка над JwtAuthGuard |
| **cms-service** | `CanCreatePlanGuard` | Есть ли `CmsPostCreate` permission + не превышен ли лимит `CmsPlans` (5 шт) |
| **cms-service** | `CanCreateContentGuard` | Есть ли `CmsPostCreate` permission + не превышен ли лимит `CmsPosts` |
| **telegram-service** | `CanJoinChannelGuard` | (опционально) лимит на количество каналов в подписке |
| **billing-service** | (нет Guard, только gRPC API) | Сам валидирует лимиты внутри транзакции |

### Где НЕ нужно проверять лимиты

- **auth-service** — не имеет понятия "лимит", это identity management
- **Внутренние RPC между сервисами** (например, `cms → billing`) — лимиты уже проверены в Guard'е на api-gateway
- **batch jobs / scheduled tasks** (например, scheduled публикации) — здесь нужна **предварительная блокировка** (Lock Escrow), не лимиты

## Сценарии использования (из спецификации)

### Сценарий А: Валидация действия в CMS

```
1. Пользователь публикует пост → cms-service
2. cms-service → billing-service: CheckAndConsumeResource(orgId, CmsPosts, 1)
3. billing-service проверяет OrganizationResourceWallet:
   - Кейс 1: CmsPosts пакет активен → списывает 1 токен, возвращает Allowed
   - Кейс 2: пакет пуст, USD > $0.05 → списывает USD, возвращает Allowed
   - Кейс 3: всё пусто → возвращает ResourceExhausted
4. cms-service разрешает/запрещает публикацию
```

### Сценарий Б: Создание задания на лайки (Bidding/Escrow)

```
1. Пользователь создаёт задание: 100 лайков × $0.05 = $5.00
2. task-service → billing-service: LockEscrowFunds(orgId, taskId, USD, 5.00)
3. billing-service в одной транзакции:
   - Проверяет Available >= 5.00
   - Создаёт TransactionLedger: type=EscrowLock, amount=-5.00
   - Увеличивает Locked на 5.00
4. Задание публикуется на бирже
5. Исполнитель ставит лайк → task-service → billing-service: ReleaseEscrowFunds(taskId, executorId, 0.045, 0.005)
6. billing-service:
   - Уменьшает Locked на 0.05 (task budget)
   - Создаёт TransactionLedger: type=Earned, amount=+0.045 для исполнителя
   - Создаёт TransactionLedger: type=Earned, amount=+0.005 для платформы
   - Списывает Locked из Available (если USD)
```

### Сценарий В: Пополнение баланса (NowPayments)

```
1. Пользователь в UI: "Пополнить $50"
2. Frontend → api-gateway → billing-service: CreateInvoice(orgId, planId=null, 50, "usdttrc20")
3. billing-service → NowPayments API: POST /payment (price_amount=50, pay_currency=usdttrc20, order_id=orgId:timestamp)
4. NowPayments возвращает pay_address, payment_id
5. billing-service создаёт PaymentInvoice (status=Created) + возвращает адрес на UI
6. Пользователь оплачивает → блокчейн → NowPayments
7. NowPayments → API Gateway → billing-service: processConfirmedPayment
8. billing-service:
   - verifyWebhookSignature(...)
   - Transaction:
     - upsert PaymentInvoice (status=Confirmed) — idempotency
     - update OrganizationResourceWallet (USD +50)
     - insert TransactionLedger (type=Deposit, +50)
9. UI: баланс обновлён
```

## Observability

- **Бизнес-аналитика:** PostHog (PackagePurchase, Deposit, EscrowLock, EscrowRelease)
- **Инженерный мониторинг:** Prometheus + OpenTelemetry (gRPC latencies, queue depth, Redis hit rate)
- **Grafana:** дашборды для LTV, churn, активных кошельков

## Dependencies от auth-service

> **См. также:** `docs/services/AUTH.md` для текущего состояния auth (там подробно описан partial refactor).

Для работы billing нужны следующие вещи от auth:

1. **`organization: uuid`** — связь с организацией пользователя. **Сейчас** auth не имеет полноценных Organizations (есть только Account). Нужно доделать Organizations + Members в auth.
2. **Permissions enum** — для проверки "может ли пользователь делать X". Сейчас permissions определены только в spec (`docs/services/AUTH.md` → "Database Schema" → "Планируемая"), но не реализованы.
3. **`getCurrentAccount` gRPC** — работает. Достаточно для базового использования (получить account_id).

> **Важно:** auth flow (signin/signup/callback) **НЕ** делается через auth-service gRPC. Он реализуется в Astro frontend через PKCE против встроенного UI **EdgeDB** (`ext::auth`). Это значит, что auth-service **не должен** реализовывать signin/signup/callback — billing не должен ждать этих методов.

**Блокер:** пока auth не реализует Organizations + Permissions, billing может работать только в "упрощённом" режиме (только per-user балансы, без multi-tenancy).

## Комиссии сервиса (открытый вопрос)

> **Из обсуждения:** не до конца понятно, как будут учитываться комиссии сервиса за те или иные действия пользователей.

Возможные подходы (требует обсуждения с командой):

1. **Фиксированная комиссия за транзакцию** — например, 5% от любого перевода. Списывается из суммы перевода (escrow), остальное уходит исполнителю.
2. **Подписочная модель** — комиссия = 0 для платных тарифов, X% для Free-тарифа.
3. **Комиссия за конкретные действия** — отдельно за создание Task, отдельно за публикацию, отдельно за Escrow.
4. **Hybrid** — фикс + процент.

**Текущее состояние:** в спецификации упомянуто что "0.005 уходит вам как комиссия платформы" в `ExecutePayout`. Это **5% от cost_per_action** (если cost_per_action = $0.05, то platform fee = $0.005, исполнителю $0.045).

**TODO:** уточнить у команды модель комиссий, документировать в `BillingPlan.commission_*` fields или отдельной схеме.

## Создание billing-service (шаги)

> **Стратегия:** скопировать любой существующий gRPC-микросервис как boilerplate. **Рекомендую `telegram-service`** — у него много модулей и хорошо структурирован код.

```bash
# 1. Скопировать структуру
cp -r apps/backend/telegram-service apps/backend/billing-service
cd apps/backend/billing-service

# 2. Переименовать пакет
# package.json: "@kvads/billing-service"
# nest-cli.json: entryFile/main → billing
# src/main.ts: подключить правильный proto (billing)

# 3. Настроить proto
mkdir -p libs/proto/src/source/proto/billing
# Создать billing.proto с методами:
# - CheckAndConsumeResource
# - LockEscrowFunds
# - ReleaseEscrowFunds
# - CreateInvoice
# - ActivatePlan
# - GetWallet
# - GetLedger

# 4. Создать GraphQL guards в api-gateway
# (rate limit interceptor, etc.)

# 5. Создать migrations в Gel (gel migration create)

# 6. Обновить docker-compose.yaml
# - Добавить billing сервис (порт 4005)
# - Создать отдельный Gel-инстанс gel-billing (или использовать общий)

# 7. Обновить docs/PROJECT.md и docs/services/SERVICES.md
# (поменять статус billing с 📅 на ✅)
```

## Roadmap

| Когда | Что |
|-------|-----|
| Сейчас | api-gateway, auth, cms, telegram работают; payment работает локально |
| Скоро | Создание `billing-service` на основе `docs/services/BILLING.md` |
| Позже | Миграция Order flow из `payment` → `billing` |
| Ещё позже | Стратегия для `payment-service` (удалить или оставить для крипто-задач) |
| TODO | Уточнить модель комиссий с командой |
| Зависит | Завершить auth-service refactor (Organizations, Permissions) |
