# Task #212: cms-service §4 — per-endpoint throttles for publish/delete/order

**Status**: Done
**Branch**: `feature/212-cms-mutation-throttles` (merged as `1d8cbdea0`, PR #256, 2026-12-12)
**Source**: `docs/PRODUCTION_READINESS.json` → cms-service `t3_backlog` §4; `docs/audits/cms-service-reaudit-2026-12-10.md` §4.

---

## Problem

Plan and content writes carry explicit `@Throttle(20/60 s)` limits, but the
publication write surface (resend, create, update, publish, delete) and the
whole order surface (joins/views/emojis creation and the four execution
mutations) only rely on the global 100 req/60 s guard. Publish and order
creation enqueue paid work, so an accidental client loop or a hostile caller
can multiply cost within the global budget.

## Scope

- `cms/publication/publication.resolver.ts`: throttle update, publish, delete
  (create already has one).
- `cms/publication/publication.controller.ts`: throttle every mutation
  (resend, create, update, publish, delete).
- `cms/order/order.resolver.ts`: throttle the four
  `createPublication*OrderExecution` mutations (order creation already has).
- `cms/order/order.controller.ts`: throttle the three creation POSTs.
- Same limit as the existing cms mutations: 20 requests / 60 s per client.
- Read/list routes are left on the global guard — this task prices writes.

## Acceptance

- [x] `pnpm --filter @kvads/api-gateway lint/build/test` — green
- [x] a throttled endpoint returns 429 above the limit, other endpoints keep
      working (targeted e2e)
- [x] readiness JSON/MD updated
