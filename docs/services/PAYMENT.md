# Payment Service

> **Status: STABLE, but pre-existing build issue.** Сервис работает локально, но имеет pre-existing TypeScript incompatibility с `ox@0.14.x` пакетами (транзитивная зависимость через `wagmi`). Docker-сборка для payment требует отдельной работы — см. "Known Issues" ниже. **В будущем, часть логики может быть перенесена в `billing-service`** (см. `docs/services/BILLING.md`).

## Description

NestJS gRPC микросервис для платежей, инвойсов, планов и балансов. Использует **Gel**, **Redis**, **Wagmi/Viem** для EVM blockchain. Отвечает за обработку крипто-инвойсов (ERC20 токены) для пополнения баланса пользователей.

## Technology Stack

- **Framework:** NestJS
- **Database:** Gel
- **Transport:** gRPC (localhost:4004)
- **Queue:** Bull (Redis)
- **Blockchain:** **Wagmi + Viem** (Ethereum) — см. "Known Issues" про `ox` транзитивную зависимость
- **Crypto primitives:** `@noble/curves/secp256k1` для подписей

## Modules

### PaymentInvoice (`src/invoice/`)
EVM invoice lifecycle (create, pay, confirm). Генерация EVM keypairs (secp256k1). Подтверждение через blockchain watcher.

### PaymentPlan (`src/plan/`)
Subscription plans (name, duration, amount). **DEPRECATED — будет перенесён в `billing-service`**.

### PaymentOperation (`src/operation/`)
Transfers, balance calculation. Redis cache. **DEPRECATED — будет перенесён в `billing-service` как `TransactionLedger`.**

### PaymentGateway (`src/gateway/`)
Blockchain watcher. Wagmi для ERC20 Transfer events. 6-block confirmations. Этот модуль специфичен для payment (blockchain) и не переносится в billing.

### PaymentAmount (`src/amount/`)
Monetary amounts tied to currencies.

### PaymentCurrency (`src/currency/`)
Supported cryptocurrencies (chainId, decimalPlaces).

## Database Schema (Gel)

- **PaymentCurrency** — `chainId`, `decimalPlaces`
- **PaymentAmount** — link to PaymentCurrency
- **PaymentPlan** — `name`, `duration`, link to PaymentAmount
- **PaymentInvoice** (abstract) — `status: Created|Payed|Received|Confirmed|Canceled|Expired`
- **PaymentEvmInvoice** — `transactionHash`, `confirmedAt`
- **PaymentOperation** — `from`, `to`, link to PaymentAmount

## Invoice Status Flow

```
Created → Payed → Received → Confirmed
                ↓
            Canceled | Expired
```

## API Endpoints (gRPC)

### PaymentOperationService
- `createPaymentOperation`, `getPaymentOperationById`, `getBalanceByAccount`

### PaymentEvmInvoiceService
- `createPaymentEvmInvoice`, `getPaymentEvmInvoiceById`, `getPaymentEvmInvoicesByAccount`

### PaymentPlanService
- `createPaymentPlan`, `getPaymentPlanById`, `getPaymentPlans`

## External Integrations (gRPC)

| Сервис | Порт | Использование |
|--------|------|----------------|
| Auth | 4001 | Валидация токенов |
| CMS | 4002 | Получение запросов на списание (Order flow) |
| Telegram | 4003 | (опционально) Переводы через Telegram bot |

## Build & Run

- **Build:** `pnpm --filter @kvads/payment-service build`
- **Output:** `dist/main.js` (flat)
- **Start:** `node dist/main -e 'node --experimental-require-module'` (см. `start:prod` в package.json)
- **gRPC Port:** 4004

## Architecture Patterns

1. **Database Provider Pattern** — абстракция над Gel
2. **Bull Queues** (`payment:invoice`, `payment:bill`) — async обработка
3. **Gateway Scheduler** (6-block confirmations) — blockchain watcher
4. **EVM keypair generation** (secp256k1 + viem) — для кастодиальных кошельков
5. **Redis cache** для operation queries

## Known Issues

### 1. Pre-existing `ox` incompatibility (Docker build)

**Симптом:** `nest build` падает с ошибками в `node_modules/.pnpm/ox@0.14.x_typescript@5.9.3/.../ox/`:

```
error TS4113: This member cannot have an 'override' modifier because it is not declared in the base class 'Error'.
error TS2554: Expected 0-1 arguments, but got 2.
error TS2322: Type '...' is not assignable to type 'Signed<...>'.
```

**Причина:** пакет `wagmi/core` (зависимость payment-service) тянет `ox@0.14.x` (Ethereum Standard Library). Версия `ox@0.14.x` несовместима с TypeScript 5.9.x по части deep nested generics и `Error.cause` конструктора.

**Workaround (если потребуется Docker build):**
- Локально `pnpm start:dev` работает нормально
- В Dockerfile `corepack prepare pnpm@9.15.0` ставит старее — TypeScript может не дойти до `ox` ошибок
- Полное решение требует либо upgrade `ox` (но похоже проблема остаётся и в 0.14.29), либо pnpm patch на `ox`

**Решение при миграции на billing:** не использовать `wagmi/core`. Использовать только `viem` + `@noble/curves`. Это уберёт транзитивную `ox`.

### 2. Зачем нам `wagmi` если это React хуки?

Короткий ответ: **нам он НЕ нужен**. В нашем использовании `wagmi/core` — это просто server-side обёртка вокруг `viem` с типизированными функциями для конкретных контрактов (ERC20). React-хуки (`useAccount`, `useBalance`) мы **НЕ используем** (это backend).

`wagmi/connectors` имеет `react` как peer dep, что тянет ненужные транзитивные зависимости.

**При миграции на billing или новый payment-2:** использовать только `viem` + `@noble/curves`. Это решит обе проблемы (ox + react peer dep).

## Roadmap

| Когда | Что |
|-------|-----|
| Сейчас | Работает локально, has pre-existing Docker build issue |
| Скоро | Попытка полного Docker build fix (после обсуждения с командой) |
| Позже | **DEPRECATED** — основная логика переедет в `billing-service` |
| Ещё позже | Либо удаление, либо сохранение для узких крипто-задач (escrow, blockchain watcher) |

> **См. также:** `docs/services/BILLING.md` для планируемого successor.
