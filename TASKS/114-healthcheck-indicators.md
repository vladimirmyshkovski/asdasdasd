# Task #114: Healthcheck indicators for all gRPC backend services

**Status**: 🟡 In progress
**Branch**: `feature/114-healthcheck-indicators` (from develop)
**Scope**: `apps/backend/api-gateway/src/health/`
**Score impact**: +1pt cms §2 (additional healthcheck indicators) → cms 96 → **97/100**
**Audit log**: Excluded per user (2026-07-23) — auth service also lacks it.

## TL;DR

api-gateway `/health` currently probes only cms-service (:4002) via TCP. Add TCP-probes
for the remaining 4 gRPC backends: auth (:4001), telegram (:4003), payment (:4004),
billing (:4005). Extract shared TCP-probe logic into a util to avoid 4x duplication.

## Why TCP-probe, not full subsystem checks

gel/redis/bull live inside cms-service/auth-service/payment-service/telegram-service —
**not** in api-gateway. api-gateway talks to all backends via gRPC over TCP. A successful
TCP handshake on the gRPC port is the strongest cheap signal we can get from the
api-gateway tier without creating reverse-coupling (api-gateway would have to import
gel/redis/bull clients just to probe them).

Existing `cms.health.ts` already does this for :4002 — we're extending the pattern,
not introducing it.

## Sub-PR 1: Refactor + 4 new indicators (this PR)

### Files

| File | Status | Purpose |
|------|--------|---------|
| `health/tcp-health.util.ts` | NEW | Shared `parseUrl()` + `tryConnect()` helpers |
| `health/cms.health.ts` | MODIFY | Use shared util instead of inline copy |
| `health/auth.health.ts` | NEW | TCP probe on `${AUTH_SERVICE_URL}` (default :4001) |
| `health/telegram.health.ts` | NEW | TCP probe on `${TELEGRAM_SERVICE_URL}` (default :4003) |
| `health/payment.health.ts` | NEW | TCP probe on `${PAYMENT_SERVICE_URL}` (default :4004) |
| `health/billing.health.ts` | NEW | TCP probe on `${BILLING_SERVICE_URL}` (default :4005) |
| `health/health.module.ts` | MODIFY | Register 4 new providers |
| `health/health.controller.ts` | MODIFY | Call 5 indicators in `check()` |
| `health/index.ts` | MODIFY | Export new indicators |

### Pattern

Each indicator follows `cms.health.ts` exactly:

```typescript
const SERVICE_URL = process.env.X_SERVICE_URL || 'localhost:4001';
const CONNECT_TIMEOUT_MS = 2000;

@Injectable()
export class XxxHealthIndicator extends HealthIndicator {
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const { host, port } = parseUrl(SERVICE_URL);
    const reachable = await tryConnect(host, port, CONNECT_TIMEOUT_MS);
    const result = this.getStatus(key, reachable, { host, port, timeoutMs: CONNECT_TIMEOUT_MS });
    if (!reachable) throw new HealthCheckError('xxx-service unreachable', result);
    return result;
  }
}
```

### env vars

Same as `client.options.ts` (PR #104 established the env-driven convention):
- `AUTH_SERVICE_URL` (default `localhost:4001`)
- `CMS_SERVICE_URL` (default `localhost:4002`) — already in use
- `TELEGRAM_SERVICE_URL` (default `localhost:4003`)
- `PAYMENT_SERVICE_URL` (default `localhost:4004`)
- `BILLING_SERVICE_URL` (default `localhost:4005`)

## Success criteria

- [ ] `pnpm --filter @app/api-gateway lint` — 0 errors
- [ ] `pnpm --filter @app/api-gateway build` — exit 0
- [ ] `pnpm test:e2e:local:teardown` — invariant 107/5/0 maintained
- [ ] `curl http://localhost:4000/health` returns `{"status":"ok","info":{...5 indicators...}}` when all up
- [ ] If one backend is down, `/health` returns 503 with that indicator's `unreachable` reason
- [ ] PR body includes `chat-confirm: yes obtained 2026-07-23 (Давай).`
- [ ] GitHub Actions merge gate satisfied (chat-confirm only, quota exhausted)

## Score after merge

- cms: 96 → **97/100**
- Remaining to 99/100 (target): §4 throttling (2pt) + §9 negative perm tests (1pt)

## Out of scope

- Audit log (TASKS/41) — DEFERRED per user
- Real gel/redis/bull checks inside backend services — out of scope (would need gRPC health contract change)
- Per-service /health endpoints (k8s readiness probes) — not needed for current deployment
