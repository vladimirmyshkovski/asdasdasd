# Billing Amount — Design Discussion

> **Status:** DRAFT — в процессе обсуждения
> **Created:** 2026-06-10
> **Context:** После закрытия `billing-webhook-refactor` обсуждается рефакторинг amount/currency архитектуры в billing-service
> **Source file:** `.omo/drafts/billing-amount-refactor.md` — отсюда будет создан work plan после решений Q2/Q3/Q5/Q6

---

## TL;DR

Текущая реализация сумм в billing — inline `amountCents: int64` + `currencyCode: str` — не масштабируется на multi-currency (USDT в разных сетях, BTC, ETH). Планируется переход на `PaymentAmount` — отдельная сущность, ссылка через `amount_id`, immutable snapshots для исторических записей.

**Решение (250%):** копируем подход из `payment-service` (там уже есть `PaymentAmount` + `AmountService`), расширяем под custodial wallets сценарий.

---

## Принципы (согласованы)

1. **PaymentAmount = immutable snapshot.** Два Amount с одинаковым `value` — это два разных снимка, не дубликаты.
2. **Иммутабельность через Gel policy** `deny update` на `value` (требует Gel 6+, у нас уже Gel 6.2 в docker-compose).
3. **PaymentAmount живёт в billing-service** (отдельная таблица в `billing` БД), не шарим с payment-service.
4. **Связь через `amount_id: uuid`**, а не через inline value/currency.
5. **Amount = именно Amount**, а не модель для деталей BTC/ETH платежей (txHash, fromAddress — это отдельная сущность `Payment`, ещё не спроектирована).
6. **YAGNI:** закладываем core под максимум задач, но второстепенные функции — по мере необходимости.

---

## Решённые вопросы

### Q1a: Где живёт `PaymentAmount`?

**Решено:** В billing-service, в той же БД `billing` (не отдельная БД, не шарим с payment-service).

**Обоснование:**
- Простота миграции (одна БД, одна транзакция)
- Low latency (нет gRPC hop внутри billing)
- При удалении payment-service — данные уже мигрированы

### Q1b: Иммутабельность — как обеспечить?

**Решено:** Gel policy `deny update` на `PaymentAmount.value`.

**Обоснование:**
- Database-level enforcement > convention
- У нас уже Gel 6.2 в docker-compose (policy поддерживается)
- Защищает исторические записи от случайного/злонамеренного изменения
- Пишем `deny update` **только** для `value` поля (остальные — editable)

### Q4: Webhooks для custodial wallets

**Решено:** НЕ в scope `billing-amount-refactor`. Оставляем только NowPayments как основной источник.

**Обоснование:** YAGNI. Custodial wallets (TronWallet, EVMWallet) — отдельная большая задача, не блокирующая amount-рефакторинг.

---

## Открытые вопросы (нужно подумать)

### Q2: `BillingPlan.price` — тариф или snapshot?

**Проблема:** `BillingPlan` описывает продукт ("Plan Pro за $50/месяц"). Цена может меняться со временем (акции, инфляция, расширение функционала).

- Если Plan ссылается на `PaymentAmount` напрямую → update запрещён, значит при смене цены создаём новый Amount и переключаем ссылку. Исторические инвойсы сохранят ссылку на старый Amount, новые — на новый.
- Альтернатива: хранить цену inline в Plan (`priceCents: int64`), а в Invoice копировать в `amount_id` при создании.

**Пока не решено.**

### Q3: `Wallet.balancesJson` — мигрировать или оставить?

**Текущее состояние:**
```edgeql
type OrganizationResourceWallet {
    required balancesJson: str { default := '{}' };
    # Хранит {"USD": 5000, "CmsPosts": 100} как строку
}
```

**Проблема:**
- Не типизировано
- JSON.parse на каждом чтении
- Не поддерживает multi-currency

**Варианты:**
- **A)** `multi link balances: PaymentAmount` — правильно, но долго
- **B)** Оставить `balancesJson` как MVP-костыль
- **C)** Hybrid: оставить + подготовить миграцию потом

**Пока не решено.**

### Q5: Какие поля в `PaymentAmount` помимо value + currency?

**Базовые (точно нужны):**
- `value: int64` — в atomic units (cents, wei, satoshi)
- `currency: PaymentCurrency` — FK
- `createdAt: datetime` — для аудита

**Расширенные (может понадобиться для crypto):**
- `chainId: str` (TRC20/ERC20/BSC/Polygon)
- `tokenContract: str` (USDT contract address per chain)
- `decimals: int32` (override из PaymentCurrency)
- `exchangeRateUsd: decimal` (USDT != USD = 1.0 всегда)
- `description: str` (человеческое описание)

**Не хранить в PaymentAmount (отдельные сущности):**
- `txHash`, `fromAddress`, `confirmations` — это **Payment** (ещё не спроектирован)

**Пока не решено.**

### Q6: Ad-hoc Amount vs отдельный Tariff?

**Проблема (из cms-service):**
```typescript
// order.service.ts:284-294
const amountResponse = await this.paymentAmountGRPCService.createPaymentAmount({
    value: amount,      // вычисляется от тарифа × количество
    currencyId,
});
```

Здесь Amount — snapshot, но создаётся ad-hoc при каждом заказе. Нужна ли отдельная сущность `Tariff` (definition цены), или `BillingPlan` играет эту роль?

**Аргументы за Tariff:**
- `BillingPlan` — product definition, а не price definition
- Может быть несколько тарифов на один план (annual discount, promo)
- Tariff может быть переиспользован между планами

**Аргументы против:**
- Overengineering, если 1:1 Plan → Price
- Усложняет схему

**Пока не решено.** Склоняемся к "BillingPlan = тариф", но не зафиксировано.

---

## Скоуп будущего плана `billing-amount-refactor`

### Phase 1: AmountService core (MVP)
- [ ] Скопировать `amount/` модуль из `payment-service` → `billing-service`
- [ ] Расширить `PaymentAmount` schema (поля TBD по Q5)
- [ ] Создать 5-й gRPC service в billing: `AmountService` с 3 RPC:
  - `CreatePaymentAmount`
  - `GetPaymentAmountById`
  - `ListAmountsByCurrency`
- [ ] `deny update` policy на `value` (Gel 6.2)

### Phase 2: Wire amount_id everywhere
- [ ] `PaymentInvoice.amountCents + currencyCode` → `PaymentInvoice.amount: PaymentAmount`
- [ ] `TransactionLedger.amountCents` → `TransactionLedger.amount: PaymentAmount`
- [ ] `BillingPlan.priceUsdCents` → ?? (зависит от Q2)
- [ ] Обновить 4 proto-файла (добавить `amount_id` в messages)
- [ ] Обновить 4 db.provider'а (новые параметры)
- [ ] Обновить 4 gRPC клиента в api-gateway
- [ ] Добавить `AmountGrpcClient` в api-gateway

### Phase 3: Migration
- [ ] Создать миграцию `00002-...edgeql` (drop columns, add links)
- [ ] Применить к `localhost:5656/billing`
- [ ] Обновить edgeql queries
- [ ] Перегенерировать `dbqueries.js/d.ts`

### Phase 4: Test
- [ ] Создать тестовые Amount/Plan/Invoice/Ledger
- [ ] Прогнать через gRPC calls
- [ ] Проверить ссылочную целостность
- [ ] Проверить что `deny update` работает

**Оценка:** 10-12 задач, 2-3 дня работы (если Q2/Q3 решены).

---

## Зависимости от других решений

| Решение | Блокирует |
|---|---|
| Q2 (Plan.amount) | Phase 2 task для BillingPlan |
| Q3 (Wallet.balances) | Phase 2 task для Wallet |
| Q5 (PaymentAmount fields) | Phase 1 schema design |
| Q6 (Tariff entity) | Phase 1 schema (если Tariff нужен) |
| Gel 6.2 migration | Phase 1 (deny update policy) |

---

## Backlog (после amount-рефакторинга)

- [ ] Custodial wallets (TronWallet, EVMWallet) — отдельный план
- [ ] Multi-currency support (если AmountService будет шарится между сервисами)
- [ ] Exchange rate provider (CoinGecko, Chainlink)
- [ ] Payment entity (txHash, fromAddress, confirmations) — отдельная сущность
- [ ] Tariff entity (если Q6 = "да, отдельный")
- [ ] Wallet.balances миграция (если Q3 = "потом")

---

## Open questions summary (для следующей сессии)

1. **Q2:** `BillingPlan.price` — тариф (mutable reference) или snapshot (immutable copy)?
2. **Q3:** `Wallet.balancesJson` — мигрировать на `multi link balances: PaymentAmount` или оставить как MVP?
3. **Q5:** Какие поля в `PaymentAmount` (помимо `value + currency`)? Минимум для текущих задач.
4. **Q6:** Нужен ли отдельный `Tariff` entity, или `BillingPlan` достаточно?

**Не блокирующие (можно решить в процессе):**
- Конкретные `description` / `metadata` поля в Amount
- Точная формулировка Gel policy
