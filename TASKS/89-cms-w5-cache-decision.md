# Task #89: W5 — ContentCacheProvider decision (implement or delete)

**Status**: Backlog
**Branch**: `89-cms-cache-decision`
**Parent**: [[./84-cms-service-audit-refactoring.md]]

---

## Description

W5 из плана рефакторинга. `ContentCacheProvider` — incomplete cache-first layer (planned feature, не dead code). Решить: реализовать или удалить.

## Findings

- **F18** — `ContentCacheProvider` incomplete cache-first layer, не зарегистрирован в DI

## Current state (verified)

```ts
@Injectable()
export class ContentCacheProvider implements ContentProvider {
  @Inject(CACHE_MANAGER) private readonly cacheManager: Cache;
  constructor(private readonly database: ContentDatabaseProvider) {}

  async createContent(_input) {
    try { throw Error(''); } catch { throw Error(''); }  // ❌ empty stub
  }

  async updateContentById(input) {
    return await updateContentById(gelClient, input);  // ❌ no cache invalidation
  }

  async getContentById(input) {
    return await getContentById(gelClient, input);  // ❌ cache field unused
  }
}
```

`content.module.ts` registers ONLY `ContentDatabaseProvider` — `ContentCacheProvider` is exported but never instantiated.

## Two options

### Option A — Implement properly ✅ (DECIDED)

**Decision (from user):** implement.
**Rationale:** YouTube coming soon, UI will read content frequently for cross-platform preview.

Tasks:
1. Register `ContentCacheProvider` in `content.module.ts` (replace `ContentDatabaseProvider`)
2. `getContentById`:
   - Try `cacheManager.get(\`content:\${id}\`)`
   - On miss → fetch from DB → `cacheManager.set(...)` with TTL
3. `updateContentById`:
   - Call DB update
   - Invalidate cache: `cacheManager.del(\`content:\${id}\`)`
4. `createContent`:
   - Call DB create
   - Optionally warm cache

### Option B — Delete (rejected)

Не выбран. Может быть пересмотрен позже, если implement покажет низкий hit rate.

## Implementation details

- **Cache key pattern:** `content:{id}` (use `id` directly as F18 current code does)
- **TTL:** определить на основе реального read pattern (начни с 5 минут, потом метрики)
- **Cache invalidation strategy:** write-through invalidation (delete on update, not update-on-write)
- **Metrics:** track hit rate в первую неделю после deploy (если < 50% — пересмотреть TTL)
- **Failure mode:** если cache падает — fallback в DB (try/catch вокруг `cacheManager.get/set`)

## Out of scope

- Redis/Bull connection (already exists for queue — reuse `Cache` from cache-manager)
- Other cache layers (only `ContentCacheProvider`)

## Acceptance criteria

- [ ] `ContentCacheProvider` зарегистрирован в `content.module.ts` как провайдер
- [ ] `getContentById`: cache miss → DB fetch → `cacheManager.set('content:{id}', TTL)`
- [ ] `updateContentById`: после DB update → `cacheManager.del('content:{id}')`
- [ ] `createContent`: DB create → warm cache (optional)
- [ ] **Fallback**: если cache недоступен (Redis down), `getContentById` не падает — try/catch → DB
- [ ] `ContentDatabaseProvider` остаётся как private dep (не удалён)

## Verification

```bash
# 1. Сборка
pnpm --filter @kvads/cms-service build

# 2. Lint
pnpm --filter @kvads/cms-service lint

# 3. CacheProvider зарегистрирован
grep -n "ContentCacheProvider" apps/backend/cms-service/src/content/content.module.ts

# 4. CacheManager используется
grep -n "cacheManager" apps/backend/cms-service/src/content/providers/cache.provider.ts

# 5. Fallback есть
grep -n "catch" apps/backend/cms-service/src/content/providers/cache.provider.ts
```

## References

- Parent: [[./84-cms-service-audit-refactoring.md]]
- Draft: `.omo/drafts/cms-service-audit.md` (F18)

## Guardrails

- Don't change `ContentDatabaseProvider` — it's the foundation
- If implementing: register `ContentCacheProvider` AS the provider, `ContentDatabaseProvider` becomes its private dep