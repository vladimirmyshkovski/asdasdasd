---
type: fact
topic: proxy-client-module-state
discovered_at: 2026-08-22
discovered_by: sisyphus
confidence: high
verified_by_user: true
applies_to: backend
---

# @kvads/proxy- module — current state (after #150 + #153)

**Library:** `modules/proxy-client-module/` (squash-merged `bb3a785de` + `8390fa365`)
**Consumer:** `apps/backend/telegram-service/` (DI-wired via `ProxyClientModule.register([asocksConfig, iproyalConfig, redisConfig])`)

## Public API (5 methods)

```ts
proxyClientService.allocateProxy(input)  // ProxySlot
proxyClientService.releaseProxy(slotId)
proxyClientService.rotateProxy(slotId)   // new ProxySlot (old released)
proxyClientService.getProxySlot(slotId)
proxyClientService.getTrafficStats(slotId)
```

## Activation: `TELEGRAM_USE_PROXY=true`

In `.env` (or k8s secret):
```
TELEGRAM_USE_PROXY=true
ASOCKS_API_KEY=sk_live_xxx
ASOCKS_BASE_URL=https://api.asocks.com/v2   # default
IPROYAL_API_KEY=ir_live_xxx
IPROYAL_BASE_URL=https://api.iproyal.com/v1  # default
REDIS_HOST=redis.example.com
REDIS_PORT=6379
```

Without `TELEGRAM_USE_PROXY=true` → behavior unchanged (GramJS direct connect → bank risk on VPS).

## Soft-fail design (critical invariant)

ASocksProvider + IPRoyalProvider constructors **log warning + mark disabled** if env vars missing (NOT throw). `allocateSlot()` etc. throw `ProviderError` if called on unconfigured provider. `releaseSlot()` is no-op when disabled.

This pattern lets telegram-service import `ProxyClientModule` **unconditionally** — actual usage is gated by env vars.

## Documented env vars (don't lose them)

- `apps/backend/telegram-service/.env.example` — TELEGRAM_USE_PROXY, ASOCKS_*, IPROYAL_*, REDIS_*
- `modules/proxy-client-module/.env.example` — first `.env.example` for a module
- `infra/local/docker-compose.yaml` — telegram-service env block (default `TELEGRAM_USE_PROXY=false`)
- `infra/local/.env.example` — for `cp .env.example .env`
- `docs/CONFIGURATION.md` § 7 + § 10a

## Gotcha: ASocks returns HTTP/HTTPS proxy, GramJS expects SOCKS5

`new TelegramClient(..., { proxy: { ip, port, username, password, socksType: 5 } })` — works for SOCKS5 providers. ASocks API returns HTTP proxy creds; works with socksType=5 if ASocks actually provides SOCKS5 (check provider docs).

If provider only gives HTTP/HTTPS proxies, need HTTP-to-SOCKS5 bridge (Phase 2).

## Outstanding (deferred)

- **#154** — e2e test for proxy allocation flow (needs telegram-service в test infra stack)
- **Phase 2** — Bright Data / Proxy-Cheap provider implementations
- **Phase 2** — `getTrafficStats().estimatedCostUsd` — currently 0, needs billing-service integration