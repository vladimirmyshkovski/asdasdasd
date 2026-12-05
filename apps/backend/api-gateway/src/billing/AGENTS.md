# AGENTS.md — api-gateway/src/billing

## OVERVIEW

Billing domain proxy: GraphQL resolver for wallet/ledger/plan/invoice operations plus the
only REST endpoint in the domain — the NowPayments IPN webhook. All money movement lives in
`apps/backend/billing-service`; this layer only authenticates, validates, throttles, and
forwards over gRPC. The deprecated `apps/backend/payment-service` is NOT used.

## STRUCTURE

```
billing/
├── billing.resolver.ts          # GQL: getWallet/getLedger + 5 mutations; guards + perms
├── billing.service.ts           # thin passthrough to 4 gRPC clients
├── billing.model.ts             # @ObjectType GQL models
├── nowpayments-webhook.controller.ts  # POST /api/billing/nowpayments/webhook
├── dtos/nowpayments-webhook.dto.ts    # class-validator IPN payload
├── invoice.client.ts            # InvoiceService gRPC + webhook metadata
├── wallet.client.ts / ledger.client.ts / plan.client.ts
└── proto-exports.ts             # re-exports from @proto/billing/*.pb
```

## SECURITY MODEL

- **GQL**: `GqlAuthGuard` + `PermissionGuard`; permissions `BillingView`, `BillingDeposit`,
  `BillingWithdraw`. Class-level `GqlThrottlerGuard` + per-method `@Throttle`.
- **Webhook (public)**: NowPayments HMAC-SHA512 over key-sorted JSON + source-IP allowlist
  (`NOWPAYMENTS_ALLOWED_IPS`) + 100 req/min. Empty `NOWPAYMENTS_WEBHOOK_SECRET` rejects all.
- **Internal hop**: gateway attaches `x-internal-webhook-secret` metadata; billing-service
  `InternalWebhookGuard` verifies it. `INTERNAL_WEBHOOK_SECRET` must match on both services.
- **Replay safety**: billing-service transitions the invoice to Paid atomically
  (`markInvoicePaid`); duplicate `invoice_paid` returns `duplicate` without crediting.

## CONVENTIONS

- Keep resolver/service thin; business rules belong to billing-service.
- Never add direct DB access or HTTP calls to another gateway domain.
- Use `parseGRPCResponse` from `@kvads/common-module` for every gRPC call.
- Money is `int64` cents in proto; never use floats.
- Webhook payload changes must update `NowPaymentsWebhookDto` (global pipe rejects unknown
  fields with 400) and the HMAC canonicalization test.

## ENV

| Var | Purpose |
|---|---|
| `NOWPAYMENTS_WEBHOOK_SECRET` | IPN HMAC secret; empty = reject all |
| `NOWPAYMENTS_ALLOWED_IPS` | Comma-separated source allowlist; defaults to official IPs + loopback |
| `INTERNAL_WEBHOOK_SECRET` | Shared gateway ↔ billing-service gRPC secret |

## TESTS

- `apps/backend/api-gateway/test/billing/nowpayments-webhook.e2e-spec.ts` — 7 cases (valid,
  401, 403, 400, key-order, legacy header).
- `apps/backend/billing-service/test/invoice.e2e-spec.ts` — credit + duplicate replay.
- `apps/backend/billing-service/src/invoice/guards/internal-webhook.guard.spec.ts` — 4 cases.

## SEE ALSO

- `docs/services/BILLING.md`
- `docs/audits/billing-gateway-readiness-reaudit-2026-12-06.md`
- `TASKS/104-billing-api-gateway-readiness.md`
