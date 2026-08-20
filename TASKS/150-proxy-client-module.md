# 150 — `proxy-client-module` (Strategy Pattern, MVP)

**Status:** ✅ Done — Library MVP (2026-08-15 → 2026-08-18, merged via squash to develop 2026-08-18)
**Date:** 2026-08-14
**Owner:** TBD
**Branch:** `feature/150-proxy-client-module` от `develop`
**Target:** `develop`
**Priority:** 🔥 **High** — блокер для telegram-service в production

## Проблема

Telegram Service для авторизации MTProto user session (через GramJS + phone+code+2FA) ОБЯЗАН работать через прокси. Иначе:

1. **VPS hosting = datacenter IP.** Telegram при SMS-верификации видит datacenter IP → `PHONE_NUMBER_BANNED` или `FLOOD_WAIT` 24 часа.
2. **Multi-organization = 1 IP на N аккаунтов.** Даже 10 организаций × 1 аккаунт = 10 аккаунтов с 1 IP = cascade-бан.
3. **CGNAT (Carrier-Grade NAT)** — единственное, что Telegram **не может** забанить (там сидят тысячи реальных людей). Residential/Mobile прокси имитируют именно этот паттерн.

Без `proxy-client-module` невозможно:
- Залогинить Telegram-аккаунт через MTProto
- Отправить первый пост
- Легально работать на VPS

## Архитектурные принципы

### 1. Provider-агностичность (главное требование)

Провайдер — Strategy. Конкретный API-вендор (ASocks, IPRoyal, в будущем Bright Data, Proxy-Cheap, Webshare, Mobile Proxies, своя SIM-ферма) **спрятан за интерфейсом `ProxyProvider`**. `ProxyClientService` зависит ТОЛЬКО от интерфейса, не от реализации.

**Контракт — это promise.** Нельзя в `ProxyClientService.allocate(...)` иметь `if (provider === 'asocks') { ... }`. Это будет означать, что мы привязаны к вендору.

### 2. Не микросервис, а клиентский модуль

`proxy-client-module` импортируется напрямую в `telegram-service` через DI. Никакого gRPC, никакого отдельного Gel-инстанса, никакого дополнительного Docker-контейнера в `docker-compose.yml`.

**Миграция в `network-service` пойдёт БЕЗ изменения API `ProxyClientService`** — просто под капотом модуль переключится с прямого HTTP на gRPC клиент. Telegram Service это не заметит.

### 3. Redis, не Gel

Slot-ы короткоживущие (sticky session 10–60 минут, затем освобождение). Хранить в Gel — overkill. Redis TTL = automatic cleanup, native use case.

**При миграции в `network-service`:** Gel-таблица `NetworkProxySlot` заменит Redis-ключи, но публичное API модуля не изменится.

### 4. Rent-режим (Per-GB) для MVP

Только два use-case:
- **Residential** — `$3–4.90/GB` — для массовых аккаунтов
- **Mobile** — `$4.50–7/GB` — для качественных аккаунтов

**НЕ в MVP:** Dedicated port, SIM-ферма, Purchase mode. Это уйдёт в `network-service` будущего.

### 5. Sticky Sessions

Прокси-слот имеет фиксированный IP на время sticky session (10–60 минут). Telegram видит один IP — нет подозрительной ротации. По истечении TTL — `ProxyClientService` сам освобождает slot.

## Technology Stack

| Слой | Технология | Обоснование |
|------|-----------|-------------|
| **Framework** | NestJS Module (DI) | Consistency с `pexels-module`, `minio-client-module`, `tgstat-module` |
| **HTTP** | `@nestjs/axios` | Уже в shared deps проекта |
| **Cache** | Redis (`ioredis`) | Уже в проекте (использует `pexels-module`) |
| **Config** | `@nestjs/config` + typed config | Паттерн `pexels-module/src/config/` |
| **Transport** | ❌ Не gRPC | Это client-module, не service |
| **Storage** | Redis (TTL) | Slot-ы короткоживущие |
| **Providers** | ASocks + IPRoyal (MVP) | Самые дешёвые + sticky из коробки |

## File Structure

```
modules/proxy-client-module/
├── AGENTS.md                         # mini-doc для подмодуля (30-80 строк)
├── README.md
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── src/
│   ├── proxy-client.module.ts        # Public API модуля
│   ├── proxy-client.service.ts       # Facade (ProviderRegistry + Redis)
│   ├── proxy-client.controller.ts    # Optional: HTTP для health-check / debug
│   ├── config/
│   │   ├── configuration.ts          # Loader API keys
│   │   ├── configuration.interface.ts # Typed config shape
│   │   ├── asocks.config.ts          # ASocks-specific config
│   │   ├── iproyal.config.ts         # IPRoyal-specific config
│   │   └── redis.config.ts           # Redis connection
│   ├── providers/
│   │   ├── proxy-provider.interface.ts  # ⭐ THE STRATEGY INTERFACE
│   │   ├── proxy-provider.enum.ts      # ProviderName enum
│   │   ├── proxy-provider.registry.ts  # DI-based discovery
│   │   ├── asocks.provider.ts          # ASocks HTTP adapter
│   │   ├── iproyal.provider.ts         # IPRoyal HTTP adapter
│   │   └── provider-names.ts           # String constants
│   ├── storage/
│   │   ├── proxy-slot.storage.ts       # Redis adapter (CRUD + TTL)
│   │   └── proxy-slot.dto.ts           # Data shape (serialized in Redis)
│   ├── dto/
│   │   ├── allocate-proxy.dto.ts       # Input from telegram-service
│   │   ├── proxy-slot.dto.ts           # Output (returned slot)
│   │   ├── traffic-stats.dto.ts        # Output (for billing/monitoring)
│   │   └── proxy-sub-type.enum.ts      # Residential | Mobile | ISP
│   ├── errors/
│   │   ├── proxy.errors.ts             # Base error class
│   │   ├── provider-error.ts           # Provider API error
│   │   ├── proxy-not-found.error.ts
│   │   └── proxy-expired.error.ts
│   ├── factories/
│   │   └── http.factory.ts             # Axios instance с retry
│   └── test/
│       ├── proxy-client.service.spec.ts
│       └── asocks.provider.spec.ts
└── AGENTS.md
```

## Provider Interface (THE CONTRACT)

**Файл:** `modules/proxy-client-module/src/providers/proxy-provider.interface.ts`

```typescript
/**
 * Proxy Provider — Strategy interface.
 * 
 * Любой новый провайдер (Bright Data, Proxy-Cheap, Mobile Proxies,
 * своя SIM-ферма) реализует ЭТОТ интерфейс. ProxyClientService
 * не знает о деталях — он работает только через этот контракт.
 */
export interface ProxyProvider {
    /** Уникальное имя для DI-связывания */
    readonly name: ProxyProviderName;

    /** Какие sub-types этот провайдер умеет */
    readonly supportedSubTypes: ProxySubType[];

    /** Выделить прокси-слот с sticky session */
    allocateSlot(input: AllocateSlotInput): Promise<ProxySlotCredentials>;

    /** Освободить слот (закрыть сессию у провайдера) */
    releaseSlot(sessions: ProviderSessionRef): Promise<void>;

    /** Принудительная ротация IP (новая sticky session) */
    rotateIp(sessions: ProviderSessionRef): Promise<ProxySlotCredentials>;

    /** Получить статистику трафика */
    getTrafficStats(sessions: ProviderSessionRef): Promise<TrafficStats>;
}

/** Унифицированное представление слота, не зависящее от вендора */
export interface ProxySlotCredentials {
    readonly host: string;
    readonly port: number;
    readonly username: string;
    readonly password: string;
    readonly stickySessionId: string;  // opaque ID, opaque provider semantics
    readonly countryCode: string;
    readonly proxySubType: ProxySubType;
    readonly expiresAt: Date;          // Для Redis TTL
}

/** Абстракция над внутренним ID провайдера */
export interface ProviderSessionRef {
    readonly stickySessionId: string;
}
```

**ProxyClientService → telegram-service interface (стабильный, не меняется):**

```typescript
export interface AllocateProxyInput {
    readonly organizationId: string;
    readonly countryCode: string;
    readonly proxySubType: ProxySubType;
    readonly stickyDurationMinutes?: number;  // default 30
    readonly preferredProvider?: ProxyProviderName;  // optional, авто-fallback
}

export interface ProxySlot {
    readonly id: string;             // наш внутренний id (nanoid)
    readonly organizationId: string;
    readonly providerName: ProxyProviderName;
    readonly host: string;
    readonly port: number;
    readonly username: string;
    readonly password: string;
    readonly proxySubType: ProxySubType;
    readonly countryCode: string;
    readonly stickySessionId: string;
    readonly allocatedAt: Date;
    readonly expiresAt: Date;
}

@Injectable()
export class ProxyClientService {
    /**
     * Allocate proxy slot. Auto-selects provider if preferred not specified.
     * Возвращает slot, который telegram-service использует для подключения.
     */
    allocateProxy(input: AllocateProxyInput): Promise<ProxySlot>;

    /** Освободить слот (вызывается при logout, error, или manual release) */
    releaseProxy(slotId: string): Promise<void>;

    /** Принудительная ротация IP (возвращает NEW slot, старый освобождается) */
    rotateProxy(slotId: string): Promise<ProxySlot>;

    /** Получить текущий slot по id */
    getProxySlot(slotId: string): Promise<ProxySlot | null>;

    /** Получить статистику трафика (для billing-service) */
    getTrafficStats(slotId: string): Promise<TrafficStats>;
}
```

## Provider Auto-Selection (важная деталь)

`ProxyClientService.allocateProxy({ preferredProvider: undefined, proxySubType: Residential })` должен выбрать провайдера по правилам:

```typescript
// В ProxyProviderRegistry
getRecommendedProvider(
    proxySubType: ProxySubType,
    explicit?: ProxyProviderName,
): ProxyProvider {
    if (explicit) {
        const provider = this.providers.get(explicit);
        if (!provider) throw new ProviderNotFoundError(explicit);
        if (!provider.supportedSubTypes.includes(proxySubType)) {
            throw new SubTypeNotSupportedError(explicit, proxySubType);
        }
        return provider;
    }

    // Auto-select по приоритетам — конфигурируется через DI
    const providers = Array.from(this.providers.values())
        .filter((p) => p.supportedSubTypes.includes(proxySubType));

    return this.loadBalancer.pick(providers);  // Round-robin / cost-based
}
```

**Default priority (конфигурируется):**
1. Mobile → **ASocks** (success rate 97%, дешевле IPRoyal)
2. Residential → **IPRoyal** (sticky 24h, гибкие тарифы)
3. Fallback → **ASocks** (если IPRoyal fail)

Добавление нового провайдера = одна запись в `proxy-provider.registry.ts` + prefix в файле конфига.

## Redis Schema

```
# Slot storage (TTL = sticky session duration)
proxy:slot:{slotId} → JSON({
    id: "slot_abc123",
    organizationId: "uuid",
    providerName: "ASocks",
    host: "...",
    port: 1080,
    username: "...",
    password: "...",
    proxySubType: "Mobile",
    countryCode: "US",
    stickySessionId: "sess_xyz789",  // opaque ID
    allocatedAt: "2026-08-14T10:00:00Z",
    expiresAt: "2026-08-14T10:30:00Z",
    trafficUsedBytes: 0,
})

# TTL auto-cleanup
EX proxy:slot:{slotId} 1800  # 30 минут

# Organization → slots index (для cleanup при удалении org)
proxy:org:{organizationId}:slots → SET{slotId1, slotId2, ...}
```

## Data Ownership: Что Где Хранится

**Критически важно:** `proxy-client-module` хранит **ТОЛЬКО runtime credentials** в Redis. Persistent state живёт в `telegram-service.Gel.TelegramApp`.

```
┌─────────────────────────────────┐         ┌──────────────────────────────┐
│ gel-telegram                    │         │ redis (proxy-client-module)  │
│ (telegram-service)              │         │ runtime, short-lived         │
│                                 │         │                              │
│ type TelegramApp {              │         │ proxy:slot:{slotId} {        │
│   required proxyConfig: {       │ ──────► │   host, port, user, pass,    │
│     proxySubType: 'Mobile',     │ inputs  │   stickySessionId,           │
│     countryCode:   'US',        │         │   organizationId,            │
│     preferredProvider?: 'ASocks'│         │   proxySubType, country,     │
│   }                             │         │   expiresAt, ...             │
│   property lastUsedSlotId? uuid │ ◄────── │ }                            │
│   ...                           │ audit   │ TTL 1800s                    │
│ }                               │ info    │                              │
└─────────────────────────────────┘         └──────────────────────────────┘
                ▲                                       ▲
                │ persistent state                      │ runtime credentials
                │ (preferences)                         │ (30 min, auto-cleanup)
                │                                       │
                └─────────── telegram-service ──────────┘
                            orchestrates on login/re-login
```

**Что отвечает за что:**

| Хранилище | Что | Lifecycle | Owner |
|----------|-----|-----------|-------|
| `gel-telegram.TelegramApp.proxyConfig` | Persistent preferences (sub-type, country, provider) | Пока существует TelegramApp | `telegram-service` |
| `gel-telegram.TelegramApp.lastUsedSlotId` | Audit: последний slot id (опционально) | Пока существует TelegramApp | `telegram-service` |
| `redis.proxy:slot:{slotId}` | Runtime credentials (host/port/user/pass) | 30 минут sticky session | `proxy-client-module` |
| `redis.proxy:org:{organizationId}:slots` | Index для cleanup при удалении org | До удаления org | `proxy-client-module` |

**`proxy-client-module` НЕ пишет в Gel.** Это ответственность `telegram-service` — он решает, когда обновлять `proxyConfig` (например, когда юзер меняет настройки через админку).

**Flow на повторный логин:**

1. User логинится в Telegram-аккаунт → `telegram-service` берёт `TelegramApp.proxyConfig`
2. `telegram-service` → `proxyClientService.allocateProxy({ ...proxyConfig, organizationId })`
3. `proxy-client-module` выбирает провайдера (matches `proxyConfig.preferredProvider`), запрашивает у ASocks/IPRoyal **новые credentials**
4. Сохраняет в Redis с TTL 30 мин
5. Telegram Service использует credentials для MTProto подключения
6. По истечении TTL → Redis auto-cleanup, slot исчезает
7. **Persistent state (`proxyConfig`) остаётся в `TelegramApp`** → следующий логин возьмёт те же предпочтения

**При миграции в `network-service`:**

- `gel-network` появится таблица `NetworkProxySlot` — для **persistent** слотов (когда SIM-ферма / dedicated port = долгоживущие, не 30-минутные)
- `TelegramApp.proxyConfig` остаётся в `gel-telegram` — он не мигрирует
- `proxy-client-module` под капотом начнёт слать gRPC-запросы в `network-service` если `proxyConfig.persistent: true` (для SIM-фермы / dedicated), иначе продолжит использовать Redis

**Инвариант:** `proxy-client-module` не владеет persistent state. Это позволяет мигрировать в `network-service` без поломки `telegram-service` — он продолжает читать `TelegramApp.proxyConfig` где и раньше.

## MVP Providers (минимальный набор)

### ASocks Provider

**Endpoints:**
- `POST https://api.asocks.com/v2/proxy/allocate` — выделить слот
- `POST https://api.asocks.com/v2/proxy/release` — освободить
- `POST https://api.asocks.com/v2/proxy/rotate` — ротация
- `GET https://api.asocks.com/v2/proxy/traffic` — статистика

**Auth:** `X-API-Key: {ASOCKS_API_KEY}`

**Config:** `ASOCKS_API_KEY`, `ASOCKS_BASE_URL`

**Pros:** Mobile success rate 97%, дешёвые residential, оплата криптой (no KYC, no card).

### IPRoyal Provider

**Endpoints:**
- `GET https://api.iproyal.com/v1/proxy/allocate`
- `POST https://api.iproyal.com/v1/proxy/release`
- `POST https://api.iproyal.com/v1/proxy/rotate`

**Auth:** `Authorization: Bearer {IPROYAL_TOKEN}`

**Config:** `IPROYAL_TOKEN`, `IPROYAL_BASE_URL`

**Pros:** Sticky session до 24 часов, гибкие тарифы, no crypto-only.

## Configuration Pattern (из pexels-module)

**Файл:** `modules/proxy-client-module/src/config/configuration.ts`

```typescript
export interface ProxyClientConfig {
    asocks: {
        apiKey: string;
        baseUrl: string;
    };
    iproyal: {
        apiKey: string;
        baseUrl: string;
    };
    redis: {
        host: string;
        port: number;
        password?: string;
    };
    defaultStickyDurationMinutes: number;
    defaultProxySubType: ProxySubType;
}

export default (): ProxyClientConfig => ({
    asocks: {
        apiKey: process.env.ASOCKS_API_KEY || '',
        baseUrl: process.env.ASOCKS_BASE_URL || 'https://api.asocks.com/v2',
    },
    iproyal: {
        apiKey: process.env.IPROYAL_API_KEY || '',
        baseUrl: process.env.IPROYAL_BASE_URL || 'https://api.iproyal.com/v1',
    },
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD,
    },
    defaultStickyDurationMinutes: 30,
    defaultProxySubType: ProxySubType.Residential,
});
```

**Регистрация в `.env`:**
```bash
ASOCKS_API_KEY=...
IPROYAL_API_KEY=...
ASOCKS_BASE_URL=https://api.asocks.com/v2
IPROYAL_BASE_URL=https://api.iproyal.com/v1
```

## Error Handling

```typescript
export class ProxyError extends Error {
    constructor(
        public readonly code: ProxyErrorCode,
        message: string,
        public readonly details?: Record<string, unknown>,
    ) {
        super(message);
    }
}

export enum ProxyErrorCode {
    PROVIDER_NOT_FOUND = 'PROVIDER_NOT_FOUND',
    SUBTYPE_NOT_SUPPORTED = 'SUBTYPE_NOT_SUPPORTED',
    ALLOCATION_FAILED = 'ALLOCATION_FAILED',
    SLOT_NOT_FOUND = 'SLOT_NOT_FOUND',
    SLOT_EXPIRED = 'SLOT_EXPIRED',
    ROTATION_FAILED = 'ROTATION_FAILED',
    RELEASE_FAILED = 'RELEASE_FAILED',
    TRAFFIC_STATS_FAILED = 'TRAFFIC_STATS_FAILED',
    CONFIGURATION_ERROR = 'CONFIGURATION_ERROR',
}
```

## Acceptance Criteria

### Phase 1 (MVP — 1 PR)
- [ ] Module создан и компилируется (`pnpm --filter @kvads/proxy-client-module build`)
- [ ] `ProxyProvider` interface реализован
- [ ] ASocksProvider внедрён и протестирован (mocked HTTP)
- [ ] IPRoyalProvider внедрён и протестирован (mocked HTTP)
- [ ] ProxyProviderRegistry поддерживает auto-selection
- [ ] Redis storage работает (TTL verified)
- [ ] `ProxyClientService` имеет полный public API
- [ ] Unit tests: ≥80% coverage
- [ ] `telegram-service` может импортировать и использовать `allocateProxy()` end-to-end
- [ ] E2E test: allocate → use slot для MTProto login → release
- [ ] AGENTS.md для подмодуля создан
- [ ] KNOWN_ISSUES.md дополнен, если есть gotchas

### Phase 2 (post-MVP, отдельный TASKS)
- [ ] Bright Data provider
- [ ] Proxy-Cheap provider
- [ ] Webshare provider
- [ ] Load balancing strategies (cost-based, success-rate-based)
- [ ] Traffic stats aggregation + reporting to billing-service

### Phase 3 (network-service migration, отдельный TASKS)
- [ ] Выделение `proxy-client-module` в `apps/backend/network-service`
- [ ] gRPC API из `network-service.proto` (matches ProxyClientService interface)
- [ ] ProxyClientModule → gRPC client wrapper
- [ ] Gel database `gel-network` (slot persistence > 1 hour)
- [ ] SIM-farm proxy provider interface
- [ ] Dedicated port provider interface

## Score Impact

**MVP Impact:**
- Без этого модуля: Telegram Service = бан в первые 5 минут логина
- С этим модулем: Telegram Service готов к использованию на VPS

**Ops:**
- Cost: ~$3–5/ГБ трафика AMR. Минимальный MVP (10 организаций × 1 аккаунт × 1 логин/неделю) = $5–10/мес
- Зависимости: 2 внешних API key (ASocks + IPRoyal)

## Risk Assessment

| Risk | Severity | Mitigation |
|------|----------|------------|
| ASocks API изменится | Medium | Interface abstraction (strategy pattern) — адаптер 1 файла |
| IPRoyal rate limits | Low | Auto-fallback в registry |
| Redis down | High | Slot retrieval fail-fast → освободить через provider API |
| Slot stolen (другой user) | Medium | Sticky session id opaque, нельзя угадать |
| VPS от IPv4 rotating | Medium | ASocks/IPRoyal поддерживают sticky, но IP может rotate если провайдер ротирует внутри |

## Migration Path → `network-service`

Шаг 1: Создаётся `apps/backend/network-service` с gRPC API **matching ProxyClientService interface byte-for-byte**.

Шаг 2: `ProxyClientModule` переключается на gRPC клиент вместо прямых HTTP вызовов. **Public API остаётся неизменным**.

Шаг 3: `telegram-service` не знает, что под капотом теперь gRPC. Ни одного import не меняется.

Шаг 4: Добавляются новые use-case'ы (SIM-ферма, dedicated port), которые НЕ идут в `ProxyClientService` (deprecated, только Rent), а вводят новые методы.

**Этот план важен.** Нельзя начинать `proxy-client-module` без Strategy Pattern — иначе при миграции в service поломаем весь telegram-service.

## Связанные документы

- `apps/backend/telegram-service/` — primary consumer
- `modules/pexels-module/` — closest pattern reference (factory, config, cache)
- `modules/minio-client-module/` — pattern reference (lib/ structure)
- `modules/pexels-module/src/providers/` — provider pattern (если уже реализован)
- `docs/ARCHITECTURE.md` — Service-vs-Module rules
- `docs/PATTERNS.md` — DI patterns, ConfigModule patterns
- `TASKS/149-hoist-package-json-from-dist.md` — unrelated infra issue

## Definition of Done

- ✅ `pnpm --filter @kvads/proxy-client-module build` → 0 errors
- ✅ `pnpm --filter @kvads/proxy-client-module test` → 100% pass
- ✅ `telegram-service` может perform MTProto login через proxy slot (e2e test)
- ✅ AGENTS.md создан
- ✅ KNOWN_ISSUES.md дополнен (если применимо)
- ✅ Sprint goal: telegram-service на VPS работает без банов


## Progress (2026-08-15 → 2026-08-18, MERGED)

### Library MVP — все 5 волн сделаны ✅

1. **`af20fabf0`** — feat: Strategy interface + ASocks + IPRoyal providers + HTTP factory
2. **`cda45fad8`** — feat: Redis storage + ProviderRegistry + ProxyClientService facade
3. **`b523ee375`** — fix: NestJS 11 multi-provider pattern + drop rimraf prebuild
4. **`19a1ad755`** — (force-pushed during #151 rebase)
5. **`fe5fb0aae`** — feat: Quality gates — lint clean (0 errors) + 30/30 tests pass

### Quality verification (kvads-local-base image)

```
$ pnpm --filter @kvads/proxy-client-module lint
✖ 13 problems (0 errors, 13 warnings — все в spec файлах)

$ pnpm --filter @kvads/proxy-client-module test
Test Suites: 5 passed, 5 total
Tests:       30 passed, 30 total

$ pnpm test:e2e:local:teardown
==> Tests PASSED  (140 passed, 5 skipped, 145 total)
```

### Library scope (что готово к использованию)

✅ `@kvads/proxy-client-module` импортируется через DI в любой NestJS app
✅ `ProxyClientModule.register(configs)` — multi-provider config через `useFactory+inject[]`
✅ Strategy Pattern: добавление нового провайдера (Bright Data, Proxy-Cheap, SIM-ферма) не требует изменения `ProxyClientService`
✅ Redis-backed storage с TTL + org index для sticky sessions
✅ 2 провайдера в MVP: ASocks (x-api-key) + IPRoyal (bearer)

### Deferred to TASKS/153 (integration)

❌ Интеграция в `apps/backend/telegram-service/app.module.ts`
❌ Замена GramJS `tcp.connect({...})` → `proxyClient.allocateProxy({...})`
❌ e2e test для полного flow: register Telegram account → через proxy → first message sent
❌ Cleanup WIP commit history

### Closed via

- Branch `feature/150-proxy-client-module` → squash-merged в develop
- Commits: `af20fabf0`, `cda45fad8`, `b523ee375`, `19a1ad755`, `fe5fb0aae`

