# 153 — Integrate proxy-client-module into telegram-service

**Status:** 🔴 Backlog — surfaced 2026-08-18 после merge #150 (library ready, integration deferred)
**Date:** 2026-08-18
**Branch:** TBD (`feature/153-proxy-client-telegram-integration` from `develop`)
**Target:** `develop`
**Priority:** 🔥 **High** — блокер для production deploy telegram-service (VPS = datacenter IP = бан)

## Контекст

TASKS/150 завершил MVP `proxy-client-module` библиотеки (lint clean, 30/30 tests, e2e green). Но **telegram-service до сих пор НЕ использует** её — GramJS продолжает делать `tcp.connect()` напрямую к Telegram без прокси.

Без интеграции:
1. VPS hosting = datacenter IP → Telegram видит → `PHONE_NUMBER_BANNED` или `FLOOD_WAIT` 24ч
2. Multi-organization = 1 IP на N аккаунтов → cascade-бан
3. Невозможно залогинить Telegram-аккаунт через MTProto → отправить первый пост → легально работать на VPS

## Что нужно сделать

### 1. Подключить модуль в telegram-service

`apps/backend/telegram-service/src/app.module.ts`:

```ts
import { ProxyClientModule } from '@kvads/proxy-client-module';

@Module({
  imports: [
    // existing imports...
    ProxyClientModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          name: ProxyProviderName.ASocks,
          apiKey: config.get<string>('ASOCKS_API_KEY'),
          baseUrl: 'https://api.asocks.com',
        },
        {
          name: ProxyProviderName.IPRoyal,
          apiKey: config.get<string>('IPROYAL_API_KEY'),
          baseUrl: 'https://api.iproyal.com',
        },
      ],
    }),
  ],
})
export class AppModule {}
```

### 2. Wrap GramJS connection через ProxyClientService

`apps/backend/telegram-service/src/auth/telegram-auth.service.ts` (или где GramJS init):

```ts
// WAS:
const client = new TelegramClient({
  apiId, apiHash,
  connection: new TCPMTProxyConnect({ host, port, ... }),
});

// NEW:
async login(phone: string) {
  const slot = await this.proxyClient.allocateProxy({
    organizationId,
    countryCode: 'US',
    proxySubType: ProxySubType.Mobile,  // качественный, антибан
    stickyDurationMinutes: 30,
  });
  
  const client = new TelegramClient({
    apiId, apiHash,
    connection: new TCPMTProxyConnect({
      host: slot.host,
      port: slot.port,
      username: slot.username,
      password: slot.password,
    }),
  });
  
  try {
    await client.start({ phoneNumber: phone });
    // ... auth flow
  } finally {
    // release slot on failure (best-effort)
    await this.proxyClient.releaseProxy(slot.id).catch(() => {});
  }
}
```

### 3. e2e test для proxy allocation flow

`apps/backend/telegram-service/test/proxy-allocation.e2e-spec.ts`:

```ts
describe('Telegram auth through proxy (e2e)', () => {
  it('allocates proxy slot, uses it for MTProto connect, releases on success', async () => {
    const slot = await proxyClient.allocateProxy({...});
    expect(slot.host).toBeTruthy();
    expect(slot.port).toBeGreaterThan(0);
    expect(slot.expiresAt.getTime()).toBeGreaterThan(Date.now());
    
    // Simulate using the slot for MTProto connect
    // (mock GramJS or use real with test Telegram session)
    
    await proxyClient.releaseProxy(slot.id);
    const retrieved = await proxyClient.getProxySlot(slot.id);
    expect(retrieved).toBeNull();
  });
  
  it('rotates slot on auth failure', async () => {
    // ...
  });
  
  it('returns slot from cache for second allocation within TTL', async () => {
    // ...
  });
});
```

### 4. Cleanup WIP history

После merge:
- Удалить `feature/150-proxy-client-module` branch (local + remote)
- Force-push develop после rebase если был

## Блокеры / зависимости

- **TASKS/150** — ✅ Done (library exists)
- **TASKS/111** — `Close the 7-pt gap on cms` — может конфликтовать с app.module.ts в api-gateway
- **TASKS/110** — Permission naming convention — может потребоваться для proxy.allocateProxy permission

## Out of Scope

- ❌ SIM-ферма провайдер — отдельная задача, миграция в network-service
- ❌ Dedicated port mode — Phase 2
- ❌ Network-service extraction — отдельный epic (см. TASKS/150 § Migration Path)

## Estimation

- Step 1 (app.module.ts): 30 мин
- Step 2 (GramJS wrap): 1-2 часа (нужен GramJS expert, MTProto docs)
- Step 3 (e2e test): 30-60 мин
- Step 4 (cleanup): 5 мин

**Total: 2.5-3.5 часа** (при условии доступа к GramJS docs / @nestjs/axios для DI integration)

## Definition of Done

- ✅ `ProxyClientModule.registerAsync()` подключён в `telegram-service/app.module.ts`
- ✅ GramJS connection использует `proxyClient.allocateProxy()` slot
- ✅ Slot освобождается при success и failure (через `releaseProxy` или TTL)
- ✅ e2e test проходит (`pnpm test:e2e:local:teardown` → 145+ tests, не 140)
- ✅ Production deploy smoke test: залогинить test Telegram-аккаунт через VPS с прокси → нет `FLOOD_WAIT` / `PHONE_NUMBER_BANNED`
- ✅ docs/KNOWN_ISSUES.md дополнен если возникли новые edge cases

## Связанные

- **TASKS/150** — library implementation (✅ Done)
- **TASKS/151** — pnpm hoisting fix (✅ Done, infra workaround)
- **TASKS/152** — `rimraf` → `rm -rf` mechanical replace (✅ Done)
- **`modules/proxy-client-module/`** — library, 42 files
- **`apps/backend/telegram-service/`** — consumer
- **commit `fe5fb0aae`** — Quality gates for proxy-client-module

## Who can take this

Someone with GramJS / Telegram MTProto знанием. Базовый NestJS DI уже в TASKS/150.
Estimated: 2.5-3.5 часа focused work + 30 мин на testing/deploy smoke.
