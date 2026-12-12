# Task #219: billing-gateway §12 — `getBillingServiceError()` helper

**Status**: In Progress
**Branch**: `feature/219-billing-error-helper`
**Source**: `docs/PRODUCTION_READINESS.json` → billing-gateway `t3_backlog`
§12 ("`getBillingServiceError()` domain helper");
`docs/audits/billing-gateway-readiness-reaudit-2026-12-06.md` §2 (−1: no
`getBillingServiceError()` helper).

---

## Problem

Every other gateway domain maps downstream failures through a
`getXServiceError()` helper. Billing has none:

- `BillingService` is a bare passthrough to four gRPC clients, so a missing
  plan (`Error('Plan not found')` in billing-service → gRPC `UNKNOWN`)
  surfaces as **500** with the raw message instead of 404;
- a client-cancelled or daemon-down call (`UNAVAILABLE`,
  `DEADLINE_EXCEEDED`) is also reported as 500 instead of 502/504, so
  monitoring cannot distinguish "billing is down" from "our bug";
- there is no single place to translate billing-service gRPC statuses.

## Design

- `apps/backend/api-gateway/src/billing/billing-error.helper.ts` (new):
  `getBillingServiceError(error)` maps the gRPC status number to a NestJS
  `HttpException`: `INVALID_ARGUMENT` → 400, `UNAUTHENTICATED` → 401,
  `PERMISSION_DENIED` → 403, `NOT_FOUND` → 404, `ALREADY_EXISTS` /
  `FAILED_PRECONDITION` → 409, `DEADLINE_EXCEEDED` → 504, everything else
  (incl. `UNKNOWN`, `INTERNAL`, `UNAVAILABLE`) → 502. The original message is
  preserved, replaced only when empty.
- `BillingService` wraps its seven delegations in try/catch and rethrows the
  mapped exception; the clients stay thin.
- billing-service `activatePlan` answers a missing plan with a real
  `RpcException(NOT_FOUND)` instead of `Error`, so the helper has something
  precise to map. Other billing RPCs already return result envelopes.
- Unit spec for the helper (each status + empty-message fallback).
- One e2e assertion: `activatePlan` for an unknown plan id yields the
  "Plan not found" domain error instead of a 500.

## Acceptance

- [x] One helper; no per-client mapping duplication
- [x] Missing plan → 404, not 500
- [x] Transport failures → 502/504, not 500
- [x] Message preserved; empty message has a fallback
- [x] Unit spec covers every mapped status
- [x] Billing resolver e2e still green; unknown-plan case added
- [x] Readiness JSON/MD: billing-gateway §12 removed, milestone added
