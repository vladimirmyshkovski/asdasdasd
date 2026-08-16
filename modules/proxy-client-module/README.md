# @kvads/proxy-client-module

Strategy-pattern proxy client for Telegram Service.

## Why

Telegram MTProto bans datacenter IPs on first login. VPS hosting + multi-organization = cascade-ban of all Telegram accounts. Residential/mobile proxy IPs (ASocks, IPRoyal) are not banned because they share CGNAT with real users.

## Install

```bash
pnpm install
# Module auto-registered via pnpm-workspace.yaml
```

## Usage (from telegram-service)

```ts
import { ProxyClientModule, ProxyClientService } from '@kvads/proxy-client-module';

@Module({
  imports: [
    ProxyClientModule.register({
      asocks: { apiKey: process.env.ASOCKS_API_KEY, baseUrl: process.env.ASOCKS_BASE_URL },
      iproyal: { apiKey: process.env.IPROYAL_API_KEY, baseUrl: process.env.IPROYAL_BASE_URL },
      redis: { host: process.env.REDIS_HOST, port: 6379 },
      defaultStickyDurationMinutes: 30,
      defaultProxySubType: 'Residential',
    }),
  ],
})
export class TelegramAppModule {}

// In auth.login() — allocate before MTProto connect
const slot = await proxyClientService.allocateProxy({
  organizationId: user.orgId,
  countryCode: 'US',
  proxySubType: 'Mobile',
});

// Connect GramJS using slot.host / slot.port / slot.username / slot.password
const client = new TelegramClient({ ..., connection: slot });

// On auth.logout() — release before disconnect
await proxyClientService.releaseProxy(slot.id);
await client.disconnect();
```

## Architecture

```
                  ┌──────────────────────────────────┐
                  │      ProxyClientService         │
                  │      (facade + Redis storage)   │
                  └─────────────────┬────────────────┘
                                    │
                          ┌─────────┴─────────┐
                          │ ProxyProvider     │
                          │ Registry (DI)     │
                          └─────────┬─────────┘
                                    │
                  ┌─────────────────┼─────────────────┐
                  │                 │                 │
            ASocksProvider    IPRoyalProvider   (future providers)
            (HTTP adapter)    (HTTP adapter)
```

## Providers

| Provider | Sub-Types | Auth | Notes |
|----------|-----------|------|-------|
| ASocks | Residential, Mobile | `X-API-Key` header | Mobile success 97%, $3–4.50/GB |
| IPRoyal | Residential, ISP | `Authorization: Bearer` | Sticky up to 24h, $4.90/GB |

## Tests

```bash
pnpm --filter @kvads/proxy-client-module test
pnpm --filter @kvads/proxy-client-module test:cov
```

## License

UNLICENSED (internal KVADS project)
