# @kvads/proxy-client-module

**Status:** Active (MVP, feature/150-proxy-client-module)
**Purpose:** Strategy-pattern proxy client for Telegram Service MTProto sessions.

## What this module does

Lets `telegram-service` allocate residential/mobile proxy slots from multiple providers (ASocks, IPRoyal) through one stable API. Without it, Telegram Service on VPS gets banned on first MTProto login (datacenter IP + multi-tenant = `PHONE_NUMBER_BANNED`).

## Public API

```ts
proxyClientService.allocateProxy(input)  // ProxySlot
proxyClientService.releaseProxy(slotId)
proxyClientService.rotateProxy(slotId)   // new ProxySlot (old released)
proxyClientService.getProxySlot(slotId)
proxyClientService.getTrafficStats(slotId)
```

## How to import

```ts
import { ProxyClientModule } from '@kvads/proxy-client-module';

ProxyClientModule.register({
  // ConfigFactory<ProxyClientConfig>
  // env: ASOCKS_API_KEY, ASOCKS_BASE_URL,
  //      IPROYAL_API_KEY, IPROYAL_BASE_URL,
  //      REDIS_HOST, REDIS_PORT, REDIS_PASSWORD
});
```

## Provider extension

Add a new provider by:
1. Implementing `ProxyProvider` interface (`src/providers/proxy-provider.interface.ts`)
2. Adding `multi: true` provider binding in `ProxyClientModule`
3. Adding config in `src/config/<provider>.config.ts`

No changes to `ProxyClientService` body — strategy by interface.

## Strategy invariant

NEVER add `if (provider === 'asocks') { ... }` in `ProxyClientService`. The whole point is that the service doesn't know which provider it talks to.

## Migration to network-service

Phase 3: replace direct HTTP calls in provider adapters with gRPC client to `apps/backend/network-service`. Public API stays identical — `telegram-service` needs no changes.

## Test strategy

- Unit tests with mocked HttpService + ioredis-mock
- No real-API integration tests in CI (mocked only — secret policy + determinism)
- ≥80% coverage enforced via jest `coverageThreshold`

## Known limitations

- Plain JSON credentials in Redis (internal `grpc-net`/`db-net` network only). Encryption is Phase 2+.
- Fire-and-forget on TTL — provider slot doesn't auto-release on Redis key expiry. Cost delta is negligible ($0.001/GB).
