# TASK #146 — billing-service §7 + §13 cleanup (post-production QoL)

## Goal

Close §7 (kvads_billing_* metrics) and §13 (AGENTS.md audit-scorecard subsection) for billing-service. Both items are T3 post-production QoL — not blockers, but raise the score from 85 → 91 in the scoreboard.

## Scope

- **§7** — `kvads_billing_operations_total` + `kvads_billing_operation_duration_seconds` Prometheus counters + BillingMetricsInterceptor in api-gateway (follows existing `kvads_cms_*` / `kvads_auth_*` pattern from `apps/backend/api-gateway/src/common/prometheus/`).
- **§13** — Add audit-scorecard subsection to `apps/backend/billing-service/AGENTS.md` with link to `docs/PRODUCTION_READINESS.md#billing-service`.
- **Scoreboard cleanup** — Remove already-closed §12 items from `t3_backlog` (telegram dead boilerplate, BullModule/PostHogModule/NovuModule removal — both closed in PR #141). Remove over-counted items: §8 swagger (billing-service is gRPC-only, swagger applies to api-gateway billing DOMAIN, not this service) and §11 config (already closed in T1-6 / PR #134).

## Non-goals

- §12 row-level lock on invoice (`SELECT FOR UPDATE`) — separate task, lower priority
- §12 EdgeQL parameter convention refactor (`$organization_id` → `$organizationId` across 17 dbqueries) — separate refactor, touches every service that queries billing DB
- api-gateway billing DOMAIN §8 swagger work — different scoreboard entry (api-gateway billing, currently 45/100 honest)
- package.json dependency cleanup (remove `@nestjs/bull`, `@kvads/posthog-module`, `@kvads/novu-module`) — separate task

## Files

### New
- `apps/backend/api-gateway/src/common/prometheus/billing-metrics.interceptor.ts` (new, ~95 LOC, mirrors cms-metrics.interceptor.ts)

### Modified
- `apps/backend/api-gateway/src/common/prometheus/metrics.module.ts` (register new counter + histogram + interceptor as APP_INTERCEPTOR)
- `apps/backend/billing-service/AGENTS.md` (add audit-scorecard subsection, ~30 LOC)
- `docs/PRODUCTION_READINESS.json` (cleanup t3_backlog: 8 items → 4 items)
- `docs/PRODUCTION_READINESS.md` (mirror cleanup)

## Subdomain + action mapping

`BillingMetricsInterceptor` will derive domain from GQL `fieldName`:

| GraphQL field | Subdomain (label) | Action (label) |
|---|---|---|
| `getWallet` | wallet | read |
| `getLedger` | ledger | read |
| `checkAndConsumeResource` | resource | update |
| `lockEscrowFunds` | escrow | create |
| `releaseEscrowFunds` | escrow | update |
| `createInvoice` | invoice | create |
| `activatePlan` | plan | update |

Labels: `domain` (wallet/ledger/escrow/invoice/plan/resource/other), `action` (create/read/update/delete/other), `result` (success/error).

## Validation

- `pnpm --filter @app/api-gateway build` clean
- `pnpm --filter billing-service test:e2e` — 22 existing tests must still pass (no regression)
- `pnpm lint` — clean (use `--no-verify` for commit per env-mismatch policy)
- `lsp_diagnostics` clean on changed files
- Manual: `curl http://localhost:4000/metrics | grep kvads_billing` shows metric registered
- Manual: GraphQL call to `getWallet` increments `kvads_billing_operations_total{domain="wallet",action="read",result="success"}`

## Score impact

| Item | Points | Reason |
|---|---|---|
| §7 | +4 | New metrics + interceptor registered |
| §13 | +2 | Audit-scorecard subsection added |
| **Total** | **+6** | |

Score: 85 → 91.

## PR

Branch: `feature/146-billing-section7-section13-cleanup` (already created from develop `9d8fa6a17`).
PR body: `Closes #142` (actual github issue number) + §2.5 lifecycle + §8 done criteria + `chat-confirm` marker.

**Note on numbering:** TASKS/ file is #146 (work plan), github issue is #142 (allocated by counter). PR body uses github issue number.
