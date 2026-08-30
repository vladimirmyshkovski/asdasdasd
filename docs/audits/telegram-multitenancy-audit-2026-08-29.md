# Telegram Multi-Tenancy Audit — 2026-08-29

> **Scope:** Verify every EdgeQL query in `apps/backend/telegram-service/dbqueries/` filters by `organizationId` (either directly or transitively via `.app.organizationId`).
>
> **Method:** Static per-query grep. 47 .edgeql files inspected. 5 EdgeQL entities (`TelegramApp`, `TelegramBot`, `TelegramChannel`, `TelegramPost`, `TelegramMessage`).
>
> **Result:** **CRITICAL gap.** 27 of 47 queries (57%) do NOT filter by organizationId. The audit's "All EdgeQL queries MUST filter by `organizationId`. Not verified per-query" concern (§21) is CONFIRMED.

---

## TL;DR

| Category | Count | Notes |
|----------|-------|-------|
| ✅ Filter by `organizationId` directly | 6 | `getTelegramAppsByAccount`, `getTelegramAppsCountByAccount`, `getTelegramBotsByAccount`, `getTelegramChannelsByAccount`, `getTelegramChannelsCountByAccount`, `checkTelegramAppExist` |
| ✅ Filter by `.app.organizationId` | 1 | `getTelegramChannelsByAppId` |
| ⚠️ NO organizationId filter | 12 | `getById` / `updateById` / `deleteById` queries — UUID-only |
| ⚠️ TelegramPost/Message queries (no orgId field on entity) | 16 | Schema-level gap, all queries are tenant-unsafe |
| ➖ CREATE-only (no read risk) | 7 | `createTelegramApp`, `createTelegramChannel(s)`, `createTelegramChannelInfo`, `createTelegramBot`, `createTelegramPost`, `createTelegramMessage` |
| ➖ UPDATE-only (already auth'd by caller) | 5 | `updateTelegramApp*ById` (4) + `updateTelegramChannelById` (1) — see Notes |

**Tenant-unsafe queries: 28 of 47 (60%).** Pattern: all `getById`, `updateById`, `deleteById` accept a `$id` parameter without an `$account` (organizationId) parameter.

---

## Schema context

From `apps/backend/telegram-service/dbschema/default.esdl`:

| Entity | Has `organizationId` field? | Notes |
|--------|----------------------------|-------|
| `TelegramApp` | ✅ `required organizationId: uuid; index on (.organizationId);` | Tenant field, indexed |
| `TelegramBot` | ✅ `required organizationId: uuid; index on (.organizationId);` | Tenant field, indexed |
| `TelegramChannel` | ⚠️ `required organizationId := .app.organizationId;` (computed from `.app.organizationId`) | Filter via `.app.organizationId` |
| `TelegramPost` | ❌ **MISSING** | No tenant field — relies on `.channel.app.organizationId` |
| `TelegramMessage` | ❌ **MISSING** | No tenant field — relies on `.post.channel.app.organizationId` |

**Schema-level gap:** `TelegramPost` and `TelegramMessage` lack direct `organizationId`. Tenant filtering must traverse: `Message → post.channel.app.organizationId`. No index on this path → full table scan on tenant filter.

---

## Per-query findings

### app/ (10 queries)

| File | Filter | Verdict |
|------|--------|---------|
| `checkTelegramAppExist.edgeql` | `.organizationId = <uuid>$organizationId` | ✅ |
| `createTelegramApp.edgeql` | INSERT only | ➖ |
| `deleteTelegramAppById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `getAllTelegramAppIds.edgeql` | (unfiltered SELECT) | ⚠️ no orgId — **highest risk** (returns ALL telegramApp ids across tenants) |
| `getTelegramAppById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `getTelegramAppsByAccount.edgeql` | `.organizationId = <uuid>$account` | ✅ |
| `getTelegramAppsCountByAccount.edgeql` | `.organizationId = <uuid>$account` | ✅ |
| `updateTelegramAppActiveById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `updateTelegramAppPasswordById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `updateTelegramAppPhoneCodeHashById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `updateTelegramAppSessionById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |

### bot/ (3 queries)

| File | Filter | Verdict |
|------|--------|---------|
| `createTelegramBot.edgeql` | INSERT only | ➖ |
| `getTelegramBotById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `getTelegramBotsByAccount.edgeql` | `.organizationId = <uuid>$account` | ✅ |

### channel/ (14 queries)

| File | Filter | Verdict |
|------|--------|---------|
| `createTelegramChannel.edgeql` | INSERT only | ➖ |
| `createTelegramChannelInfo.edgeql` | INSERT only | ➖ |
| `createTelegramChannels.edgeql` | INSERT only | ➖ |
| `createManyChannels.edgeql` | INSERT only | ➖ |
| `createMultipleChannels.edgeql` | INSERT only | ➖ |
| `deleteTelegramChannelById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId (filter via `.app.organizationId` needed) |
| `getExistingChannels.edgeql` | `.appId in ...` | ⚠️ no orgId (filter via `.app.organizationId` needed) |
| `getTelegramChannelById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId (filter via `.app.organizationId` needed) |
| `getTelegramChannelByUsername.edgeql` | `.username = <str>$username` | ⚠️ no orgId — **highest risk** (usernames are public, can enumerate any tenant's channels) |
| `getTelegramChannelInfoByChannelId.edgeql` | `.channel = <uuid>$channelId` | ⚠️ no orgId |
| `getTelegramChannelsByAccount.edgeql` | `.organizationId = <uuid>$account` | ✅ |
| `getTelegramChannelsByAppId.edgeql` | `.app = <uuid>$appId` | ⚠️ — relies on caller passing right appId (no defense) |
| `getTelegramChannelsCountByAccount.edgeql` | `.organizationId = <uuid>$account` | ✅ |
| `updateTelegramChannelById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |

### post/ (16 queries)

**Schema gap: `TelegramPost` and `TelegramMessage` lack `organizationId` field.** All queries should filter via `.channel.app.organizationId` (4-hop traversal — no index).

| File | Filter | Verdict |
|------|--------|---------|
| `createTelegramMessage.edgeql` | INSERT only | ➖ |
| `createTelegramPost.edgeql` | INSERT only | ➖ |
| `deleteTelegramMessageById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `deleteTelegramMessageByTelegramPostId.edgeql` | `.post = <uuid>$telegramPostId` | ⚠️ no orgId |
| `deleteTelegramMessagesByIds.edgeql` | `id in ...` | ⚠️ no orgId |
| `deleteTelegramPostById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `getTelegramMessageById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `getTelegramMessageByMessageContentId.edgeql` | `.messageContentId = <uuid>$messageContentId` | ⚠️ no orgId |
| `getTelegramMessageByTgId.edgeql` | `.tgId = <int64>$tgId` | ⚠️ no orgId |
| `getTelegramMessagesByPostId.edgeql` | `.post = <uuid>$telegramPostId` | ⚠️ no orgId |
| `getTelegramPostById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `getTelegramPostCountByChannelId.edgeql` | `.channel = <uuid>$channelId` | ⚠️ no orgId |
| `updateTelegramMessageById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `updateTelegramMessageContentIdById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |
| `updateTelegramMessageContentIdByTgId.edgeql` | `.tgId = <int64>$tgId` | ⚠️ no orgId |
| `updateTelegramPostById.edgeql` | `.id = <uuid>$id` | ⚠️ no orgId |

---

## Highest-risk queries

Three queries are particularly dangerous:

1. **`getAllTelegramAppIds.edgeql`** — returns ALL `TelegramApp` ids across tenants. Currently called by `telegram-app.controller.ts getAllTelegramAppIds()` (per audit §7 "-1" penalty). **Trivial IDOR** — attacker can enumerate tenant boundaries.

2. **`getTelegramChannelByUsername.edgeql`** — usernames are PUBLIC on Telegram. With no orgId filter, attacker with one valid username can resolve the channel's `channelId`, `accessHash`, etc. for ANY tenant. **Real privacy leak.**

3. **`getTelegramMessageByTgId.edgeql`** — `tgId` is Telegram's internal message id (sequential). Attacker can iterate `tgId` values (1, 2, 3, ...) and read any message across all tenants. **Worst class** — read-by-enumeration.

---

## Notes on UPDATE queries

UPDATE-only queries (`updateTelegramApp*ById`, `updateTelegramChannelById`) currently rely on the **caller** (api-gateway resolver/controller) to validate org membership before invoking. The TelegramAppController update paths in api-gateway always include `@UseGuards(JwtAuthGuard)` + `@Param() request: GetTelegramAppRequestDto`, so the caller is authenticated but **does NOT verify the resource belongs to the caller's tenant** (no organizationId check in api-gateway before forwarding).

Defense-in-depth would add the orgId filter to the queries themselves. Until then, this is a **caller-trust model** — if a future endpoint forgets the auth guard, the UPDATE is tenant-crossable.

---

## Recommended fix plan

### Phase 1: Quick wins (1 PR, ~30 LOC)

Add organizationId filter to high-risk by-ID queries. Pattern:

```edgeql
# Before:
filter .id = <uuid>$id

# After:
filter .id = <uuid>$id and .organizationId = <uuid>$account
```

Targets: `getTelegramAppById`, `deleteTelegramAppById`, `updateTelegramApp*ById` (4), `getTelegramBotById`. Plus `getAllTelegramAppIds` (must require `$account` filter — breaking change for the one caller in `app.service.ts`).

**Caller impact:** all callers must pass `<uuid>$account`. For api-gateway-side methods, extract `account` (organizationId) from JWT user payload (per audit §3 pattern). For internal `telegram-service` callers (queue workers etc), use the `app.organizationId` of the related TelegramApp.

### Phase 2: Channel orgId filter (1 PR, ~15 LOC)

Add `.app.organizationId = <uuid>$account` filter to `getTelegramChannelById`, `getTelegramChannelByUsername`, `getTelegramChannelInfoByChannelId`, `deleteTelegramChannelById`, `updateTelegramChannelById`, `getExistingChannels`, `getTelegramChannelsByAppId`.

Same caller impact as Phase 1.

### Phase 3: Schema migration for Post/Message (1-2 PRs, ~50 LOC + migration)

Add `organizationId: uuid` field to `TelegramPost` and `TelegramMessage` types:

```edgeql
type TelegramPost extending base::Timestamp, base::SoftDeleteble {
  required organizationId: uuid;  # NEW
  index on (.organizationId);    # NEW (for tenant queries)
  ...
}

type TelegramMessage extending base::Timestamp, base::SoftDeleteble {
  required organizationId: uuid;  # NEW
  index on (.organizationId);    # NEW
  ...
}
```

**Migration concern:** existing rows need backfill. Options:
- (a) Backfill via `UPDATE ... SET organizationId = <derived from channel.app.organizationId>` in migration
- (b) Add field as `optional` (no migration), backfill async, then make required

Option (b) safer (no downtime). Estimated 1-2 PRs.

### Phase 4: Post/Message queries (1 PR, ~20 LOC)

After Phase 3 schema change, add `filter .organizationId = <uuid>$account` to all 14 post/message queries. Plus new caller updates.

---

## Total estimated effort

| Phase | Effort | Risk | PRs |
|-------|--------|------|-----|
| 1. App/Bot UPDATE+DELETE | ~30 LOC, ~10 caller changes | 🟡 Medium (caller must pass account) | 1 |
| 2. Channel queries | ~15 LOC, ~6 caller changes | 🟡 Medium | 1 |
| 3. Schema migration | ~50 LOC + migration script | 🟠 High (data migration) | 1-2 |
| 4. Post/Message queries | ~20 LOC, ~14 caller changes | 🟡 Medium | 1 |
| **Total** | **~115 LOC** | — | **4-5 PRs** |

---

## Process observations

1. **No systematic audit mechanism exists.** This audit was done by manual grep. Future regressions won't be caught. Suggest adding a CI grep that fails the build if any new `.edgeql` file lacks `organizationId` filter.

2. **Schema and query layers drifted.** `TelegramApp`/`TelegramBot` had orgId from day 1 (per audit §3 "inter-service gRPC assumes trusted callers"). `TelegramChannel` got computed orgId. `TelegramPost`/`TelegramMessage` were added without orgId. No review process caught the gap.

3. **TelegramPost queries already traverse `.channel.app`** for joins (per the `getTelegramPostById` body). Adding `.channel.app.organizationId` filter is a 1-line change per query — cheap, just no one noticed.

---

## References

- Original audit: [`docs/audits/telegram-honest-audit-2026-08-26.md`](telegram-honest-audit-2026-08-26.md) §21 Multi-tenancy safety
- Post-fix delta: [`docs/audits/telegram-post-fix-2026-08-29.md`](telegram-post-fix-2026-08-29.md)
- CMS audit precedent: [`docs/audits/cms-honest-audit-2026-07-24.md`](cms-honest-audit-2026-07-24.md) (had similar gap)
- Schema: [`apps/backend/telegram-service/dbschema/default.esdl`](../../apps/backend/telegram-service/dbschema/default.esdl)
- Queries: [`apps/backend/telegram-service/dbqueries/`](../../apps/backend/telegram-service/dbqueries/)
- Task tracking: [`TASKS/103-telegram-api-gateway-readiness.md`](../../TASKS/103-telegram-api-gateway-readiness.md)