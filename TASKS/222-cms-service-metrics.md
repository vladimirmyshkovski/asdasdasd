# Task #222: cms-service §7 — service-side RPC metrics

**Status**: In Progress
**Branch**: `feature/222-cms-service-metrics`
**Source**: `docs/PRODUCTION_READINESS.json` → cms-service `t3_backlog` §7
("Metrics and a correlation id in the proto error shape");
`docs/audits/cms-service-reaudit-2026-12-10.md` row 7 (−1: no metrics;
correlation id cannot ride the gRPC error payload because the status has no
fields).

---

## Problem

cms-service logs and reports errors (global filter + Sentry + `x-request-id`
correlation), but exposes **no Prometheus metrics**: there is no
`kvads_cms_service_*` counter, so a `PERMISSION_DENIED` from the tenant
interceptor or an unhandled `INTERNAL` is invisible to monitoring unless the
gateway reports it. auth-service solved the same gap in #211; cms did not get
the port.

## Design

- `src/common/metrics/rpc-metrics.ts` (new), ported from auth-service:
  `kvads_cms_service_rpc_total{method,result}` counter, opt-in
  `CMS_METRICS_PORT` listener serving `/metrics` (no listener when unset,
  invalid port fails the boot).
- `src/common/metrics/rpc-metrics.interceptor.ts` (new): counts every answered
  RPC as `success` or `error`, including errors thrown by the tenant
  interceptor and the global filter.
- `main.ts`: register the interceptor globally, start the metrics server when
  the port is set.
- `prom-client` becomes a direct dependency of cms-service (already in the
  lock via auth-service/api-gateway, same `^15.1.3` range).
- Unit spec: counter labels, port resolution (unset/valid/invalid), and the
  interceptor's success/error paths.

## Non-goals

- Correlation id in the proto error payload: gRPC `Status` has no fields, so
  this would need a proto-wide error envelope. The existing `x-request-id`
  correlation (logs + Sentry tag) stays the mechanism; recorded as a known
  limit, not attempted here.

## Acceptance

- [x] `kvads_cms_service_rpc_total{method,result}` registered
- [x] Opt-in `CMS_METRICS_PORT` serves `/metrics`; unset = no listener
- [x] Invalid port fails fast
- [x] Interceptor counts success and error paths
- [x] prom-client direct dep + lock importer updated by hand
- [x] Readiness JSON/MD: cms-service §7 removed, milestone added
