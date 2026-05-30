# Payment Service

## Description

NestJS gRPC микросервис для платежей, инвойсов, планов и балансов. Использует **Gel**, **Redis**, **Wagmi/Viem** для EVM blockchain.

## Technology Stack
- **Framework**: NestJS
- **Database**: Gel
- **Transport**: gRPC (localhost:4004)
- **Queue**: Bull (Redis)
- **Blockchain**: Wagmi + Viem (Ethereum)

## Modules

### PaymentInvoice (`src/invoice/`)
EVM invoice lifecycle (create, pay, confirm). Генерация EVM keypairs.

### PaymentPlan (`src/plan/`)
Subscription plans (name, duration, amount)

### PaymentOperation (`src/operation/`)
Transfers, balance calculation. Redis cache.

### PaymentGateway (`src/gateway/`)
Blockchain watcher. Wagmi для ERC20 Transfer events. 6-block confirmations.

### PaymentAmount (`src/amount/`)
Monetary amounts tied to currencies

### PaymentCurrency (`src/currency/`)
Supported cryptocurrencies (chainId, decimalPlaces)

## Database Schema

- **PaymentCurrency** - chainId, decimalPlaces
- **PaymentAmount** - link to PaymentCurrency
- **PaymentPlan** - name, duration, link to PaymentAmount
- **PaymentInvoice** (abstract) - status: Created|Payed|Received|Confirmed|Canceled|Expired
- **PaymentEvmInvoice** - transactionHash, confirmedAt
- **PaymentOperation** - from, to, link to PaymentAmount

## Invoice Status Flow
```
Created → Payed → Received → Confirmed
                ↓
            Canceled | Expired
```

## API Endpoints (gRPC)

### PaymentOperationService
createPaymentOperation, getPaymentOperationById, getBalanceByAccount

### PaymentEvmInvoiceService
createPaymentEvmInvoice, getPaymentEvmInvoiceById, getPaymentEvmInvoicesByAccount

### PaymentPlanService
createPaymentPlan, getPaymentPlanById, getPaymentPlans

## Build & Run

- **Build**: `nest build --config tsconfig.build.json`
- **Output**: `dist/main.js` (flat)
- **Start**: `node dist/main`
- **gRPC Port**: 4004

## Architecture Patterns
1. Database Provider Pattern
2. Bull Queues (payment:invoice, payment:bill)
3. Gateway Scheduler (6-block confirmations)
4. EVM keypair generation (secp256k1 + viem)
5. Redis cache для operation queries
