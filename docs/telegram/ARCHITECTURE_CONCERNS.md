# Telegram Service — Architecture Concerns

> **Owner:** Project owner / Telegram Service audits
> **Status:** Decision #1 closed (PR-A + PR-B). Other concerns still open.
> **Last updated:** 2026-09-08

Four forward-looking concerns that affect any audit, refactor, or new feature work on Telegram Service (`apps/backend/telegram-service/` and `apps/backend/api-gateway/src/telegram/`).

These were surfaced by the project owner during pre-audit review (3 originally, +1 added 2026-08-27 after #103 audit). They are **not** defects — they are structural design questions whose answers shape how Telegram Service should be audited, tested, and extended.

---

## 1. Endpoint Taxonomy — Proxy vs Our Own

### Problem

Telegram Service exposes two categorically different kinds of endpoints that we currently do not distinguish in our API design:

- **1.1 — Proxy endpoints to Telegram MTProto** — these forward requests to the user's own Telegram account via the MTProto client (grammy). Examples: `sendMessageToChannelsByChannelId`, `forwardMessages`, `joinChannelByUsername`, `getMessageHistoryOfChannel`. The "source of truth" is Telegram, not our DB.

- **1.2 — Our own endpoints** — these read/write our DB (Gel/EdgeDB) and implement business logic we designed. Examples: TelegramApp CRUD (`createApp`, `getApps`), TelegramBot CRUD, scheduled post queue management.

The current API surface treats both kinds identically. From the outside (REST consumers, AI agents via MCP, frontend apps), there is no way to tell which endpoints hit Telegram and which hit our DB.

### Why this matters

- **AI agents / MCP**: An agent calling `joinChannelByUsername` needs to know it's making a side-effecting call to a live Telegram account (could trigger rate limits, could fail if session is dead, could take 5–30 seconds). The same call to `getTelegramApps` is a fast DB read. Without a distinction, agents will treat both the same and fail unpredictably.

- **Frontend UX**: REST consumers can show a "this will hit your Telegram account" warning for proxy endpoints but not for DB endpoints.

- **Audit**: From a production-readiness standpoint, proxy endpoints have **different** SLO characteristics (latency, error modes, idempotency) than our-own endpoints.

- **Permissions**: Proxy endpoints may need additional `@RequirePermission` + session-validity guards that DB endpoints don't.

### Open questions (need a decision before audit #103)

1. **Naming convention**: Should proxy endpoints carry a prefix like `proxy*` or suffix like `*ViaTelegram`, or be in a separate namespace (`/telegram/proxy/*` vs `/telegram/*`)?
2. **Decorator / metadata**: Should we add a custom decorator (e.g. `@TelegramProxy()`) for code-side discoverability? How does Apollo / Swagger expose it?
3. **MCP schema exposure**: When agents query the schema, should proxy endpoints be tagged with `x-side-effect: external` in the GraphQL schema?
4. **Documentation surface**: Where in `docs/` does this distinction get documented so future agents know?

### Current state (pre-decision)

- All endpoints currently mixed in `apps/backend/api-gateway/src/telegram/channel/channel.resolver.ts`, `bot/*.resolver.ts`, `app/*.resolver.ts`.
- gRPC methods similarly mixed in `apps/backend/telegram-service/src/{app,auth,bot,channel,post}/*controller.ts`.
- No metadata distinguishing them.

### What the audit (#103) should do

- Inventory ALL endpoints (REST + gRPC) and label each as `proxy` or `own`.
- Count by category.
- Note any endpoint that crosses categories (e.g. reads our DB then calls MTProto — like `getContentFromTgMessages`).
- Do NOT propose a naming convention yet — just catalog.

---

## 2. E2e Testing Complexity — SessionString + IP Binding + Proxy Seed

### Problem

To e2e-test Telegram Service realistically, we need a logged-in Telegram account on the test machine. The login produces a `sessionString` stored in the DB (`TelegramApp.sessionString`). **This `sessionString` is bound to the IP address** it was created from.

This creates a portability problem:

- The sessionString the owner creates on **their laptop** does NOT work on another developer's laptop (different IP).
- It does NOT work in GitHub Workflows (ephemeral runners, different IPs).
- It does NOT work on the project's CI server (different IP).

The seed story:

- **2.1** — Owner logs into Telegram interactively once → sessionString saved in DB.
- **2.2** — That sessionString needs to live in **DB seed scripts** so test runs can re-inject it.
- **2.3** — Because of IP binding, the seed must also include a **proxy configuration** (our `modules/proxy-client-module/`), so the test runs the Telegram client through a proxy that makes the sessionString "valid" regardless of where it runs.

This is the hardest part of the project's e2e story. The owner has never done it. It is **one of the more difficult design tasks** ahead.

### Current state

- `modules/proxy-client-module/` exists (per AGENTS.md reference in #46, #150 partial work). Already shipped some telegram integration per `80c9f6859` INDEX notes.
- `apps/backend/telegram-service/src/app/` has login flow (sendCode / verifyCode / signIn) producing sessionString.
- No DB seed script for telegram apps exists.
- No e2e test currently touches live Telegram APIs (tests are mocked or skipped).

### Open questions (need research + decision)

1. **Where does the proxy live?** Is it a static proxy in `infra/test/docker-compose.yml`, a SOCKS5 tunnel the runner brings up, or an external proxy service?
2. **How is the seed injected?** A `scripts/seed-telegram-test.ts` run before the test suite? An `EdgeQL` migration with test data? A docker-compose init container that pings a Gel endpoint?
3. **SessionString lifetime**: How often does the test sessionString need to be re-issued? (Telegram's official MTProto sessions can last months, but proxy IP churn can invalidate them.)
4. **Test isolation**: Can two parallel CI runs share the same sessionString (same Telegram account), or do we need per-run isolated sessions?
5. **What gets tested vs skipped?** Real Telegram interaction vs mocked telegram client. Each call to MTProto is slow (0.5–5s) and rate-limited.

### What the audit (#103) should do

- Catalog all places in `apps/backend/telegram-service/` that interact with MTProto (`grammy` imports, `telegram.send*`, `client.sendMessage`, etc.).
- Identify the minimum set of e2e tests that NEED real Telegram (vs can be mocked at the MTProto layer).
- Document the sessionString requirement gap in the audit doc — don't try to solve it as part of audit.
- Recommend creating a follow-up task (e.g. `#103.1 — Telegram e2e seed infrastructure`) for the proxy + sessionString design.

---

## 3. Telegram ↔ CMS Coupling (CURRENT: leaf, FUTURE: bidirectional)

### Problem

**Current state (verified 2026-08-26 in #103 audit):** Telegram Service does **NOT** directly call CMS Service. It is a **leaf service** — receives gRPC calls from api-gateway and cms-service, but does not call back.

**Future state (project owner, 2026-08-27):** When basic functionality is developed, telegram-service will need **bidirectional coupling** with cms-service — specifically, telegram-service should write directly to cms-service when it ingests new messages. This is the 4th concern (added after the original 3).

The current "leaf" state is **temporary**. Don't optimize for it.

### Current call graph (2026-08-26)

```
┌─────────────┐                  ┌──────────────────┐
│ api-gateway │ ──── gRPC ─────► │ telegram-service │
└─────────────┘                  └──────────────────┘
       │                                  ▲
       │ gRPC                             │ gRPC
       ▼                                  │
┌─────────────┐                           │
│ cms-service │ ──────────────────────────┘
└─────────────┘
```

- **api-gateway → telegram-service**: yes (5 client options)
- **api-gateway → cms-service**: yes
- **cms-service → telegram-service**: yes (5 client options: auth, legacyauth, app, channel, post)
- **telegram-service → anything else**: **NO** (verified via grep — 0 outbound gRPC clients)

### Future call graph (when #4 is implemented)

```
┌─────────────┐                  ┌──────────────────┐
│ api-gateway │ ──── gRPC ─────► │ telegram-service │
└─────────────┘                  └──────────────────┘
       │                                  ▲ │
       │ gRPC                             │ │ gRPC (NEW)
       ▼                                  │ ▼
┌─────────────┐ ◄──────────────────── ┌────────┐
│ cms-service │                        │ cms-side│
└─────────────┘                        │ writes  │
                                       └────────┘
```

Telegram ingestion flow will need:
```
TelegramService.ingestChannelMessage(msg)
  → DB write in telegram-service           (TelegramMessage)
    → cmsService.createContent(...)        [NEW: outbound gRPC]
      → DB write in cms-service            (Content, Post)
```

### Open questions (need decision when #4 is started)

1. **Sync mechanism (current):** How does cms-service get Telegram-side data **today**? Poll? Event? Direct gel cross-schema read? Same EdgeDB instance, different schemas? Need to investigate the current actual mechanism before designing #4.
2. **Sync mechanism (future):** Should telegram-service call cms-service via gRPC (creating bidirectional gRPC coupling), or use gel cross-schema writes (same DB instance, different schemas)?
3. **Where is the integration contract documented?** cms-service consumes telegram protos via `@kvads/proto`. Need a single doc that maps which cms-service methods call which telegram-service methods (and vice-versa, after #4).
4. **Idempotency**: If CMS calls Telegram, Telegram fails mid-way, what state is CMS in? Are retries safe?
5. **Failure modes**: If Telegram Service is down, what does CMS do? Queue? Reject? Partial publish?
6. **Migration ordering**: When data shapes change in Telegram Service or CMS, what is the migration ordering (CMS first or Telegram first)?

### What the audit (#103) did

- Verified telegram-service is currently a leaf service (no outbound gRPC clients).
- Mapped inbound gRPC: from api-gateway (5 options) and from cms-service (5 options).
- Did NOT propose the future bidirectional design — that needs a separate design task.

### Follow-up tasks needed

- **#103.7** — Document current data-sync mechanism (research task). Investigate: gel cross-schema reads, polling jobs, event bus, or direct RPC. Output: a doc + RFC for the CURRENT sync strategy.
- **#4xx (NEW)** — Design and implement bidirectional Telegram → CMS direct writes. Decision: outbound gRPC from telegram-service OR gel cross-schema writes. This is the 4th concern, captured by the project owner 2026-08-27.

---

## 4. Direct Write from Telegram → CMS (MISSED FROM ORIGINAL 3, ADDED 2026-08-27)

### Problem

When the basic functionality is developed, **telegram-service should write directly to cms-service** when it ingests new Telegram messages. Currently this is **NOT implemented** — telegram-service ingests messages into its own DB only, and cms-service reads them via some unknown sync mechanism (see concern #3 open question #1).

This is the 4th concern the project owner missed mentioning when enumerating the original 3. It is a **future direction**, not a current defect.

### Why this matters

- **Logical ownership:** Content/Post records belong to cms-service domain. Telegram ingestion creates them.
- **Transactional integrity:** Writing to both DBs in a saga is fragile. Direct gRPC write from telegram-service to cms-service keeps the data model cleaner.
- **Future feature surface:** When CMS-side analytics / moderation features need Telegram data, the sync mechanism must be reliable. Direct write eliminates polling lag.

### Current state

- telegram-service ingests Telegram messages → writes to `telegram-service/edgeql/queries.js` → DB `TelegramMessage` etc.
- cms-service does NOT have a corresponding `Content` / `Post` write triggered by telegram ingestion.
- **No outbound gRPC from telegram-service to cms-service** (verified via grep).

### Open questions (need decision before implementing)

1. **Implementation choice**: outbound gRPC (telegram-service → cms-service) OR gel cross-schema writes (same DB instance, different schemas)?
   - **Outbound gRPC**: clean separation, but adds another failure point (network, retries, idempotency).
   - **Gel cross-schema**: faster, transactional, but breaks the database-per-service isolation principle (§20 in SERVICE_READINESS.gRPC.md).
2. **Idempotency key**: how does telegram-service prevent double-creating Content if the write is retried?
3. **Backpressure**: if cms-service is slow / down, does telegram-service buffer the writes or drop them?
4. **Migration ordering**: when CMS schema changes, does telegram-service need to be re-deployed?

### Follow-up task needed

- **#4xx (NEW)** — Design + implement direct write from telegram-service to cms-service on message ingestion. Blocks on:
  1. First: investigate current sync mechanism (concern #3 open question #1)
  2. Then: decide implementation choice (open question #1 above)
  3. Then: implement + test

This task is **post-Telegram-readiness** — it requires Telegram to be production-ready first (#103.1 - #103.7 all closed).

---

## Decision #1 — Namespace + Decorator (CLOSED, 2026-09-08)

Concern #1's open questions were closed via two PRs:

### PR-A — Decorator (#183, merged)

A `@TelegramProxy()` decorator is applied to all proxy methods in
`apps/backend/telegram-service/src/` (app, auth, bot, channel,
legacyauth). Decorator source:
`apps/backend/telegram-service/src/common/decorators/telegram-proxy.decorator.ts`.

Per-method, this is the AST-level signal: `Reflect.getMetadata('telegram:proxy',
TargetClass.prototype, methodName)` returns truthy for proxy methods.

### PR-B — REST namespace split (this PR, in progress)

REST endpoints exposed by `api-gateway` now live under a dedicated prefix:

- **proxy endpoints** (MTProto / Bot API side-effects):
  - `POST /telegram/proxy/apps/sendCode/:id` (canonical app.proto auth flow)
  - `POST /telegram/proxy/apps/verify/:id`
- **own endpoints** (DB-only):
  - `POST /telegram/apps`, `GET /telegram/apps`, `GET /telegram/apps/:id`,
    `DELETE /telegram/apps/:id`, `GET /telegram/apps/count`
  - `POST /telegram/channels`, `PATCH /telegram/channels/:id`,
    `DELETE /telegram/channels/:id`, `GET /telegram/channels/:id`,
    `GET /telegram/channels`, `GET /telegram/channels/count`,
    `GET /telegram/channels/:id/history`
- **legacy auth endpoints** (T2.5 deprecated, kept for backward compat):
  - `POST /telegram/auth/legacy/sendCode/:id`
  - `POST /telegram/auth/legacy/verify/:id`

Controllers now follow the split:
- `apps/backend/api-gateway/src/telegram/app/telegram-proxy.controller.ts`
  — `TelegramProxyController` (`/telegram/proxy` prefix).
- `apps/backend/api-gateway/src/telegram/app/app.controller.ts`
  — `TelegramAppController` (`/telegram/apps` prefix, own only).
- `apps/backend/api-gateway/src/telegram/auth/legacyauth.controller.ts`
  — `TelegramLegacyAuthController` (`/telegram/auth/legacy` prefix).
- `apps/backend/api-gateway/src/telegram/auth/auth.controller.ts`
  — empty stub for API tag continuity.

### GraphQL

Apollo doesn't namespace by path; mutations keep their names. The decorator
on the telegram-service side is the code-level marker; Apollo's
`autoSchemaFile: true` aggregates all types. For MCP / agent filtering, see
`apps/backend/api-gateway/src/common/mcp/` if it exists, or plan a
`schemaTransforms` plugin as future work (TBC).

### Open follow-ups

- **Frontend consumers**: Astro pages (`/apps/[id]/send.astro`,
  `/apps/[id]/verify.astro`) currently use the GQL mutations
  `sendCodeByAppId` / `verifyCodeByAppId`, so PR-B does **not** affect the
  frontend. If a future client switches to REST, it must hit the new
  `/telegram/proxy/apps/*` paths.
- **MCP tag**: when an MCP server exposes the GraphQL schema to agents,
  proxy mutations should be tagged (`x-side-effect: external`). Deferred.

## Decision #2 — Channel service split (CLOSED, 2026-12-08)

Audit §12 flagged the seven `channel/service/*` classes as hard to navigate.
Decision: **keep the split**, add the map in
`docs/telegram/CHANNEL_SERVICE_MAP.md` (layers, ownership, call direction,
where a new RPC goes). Merging would create one ~2,000-line class mixing DB,
MTProto, files and post orchestration. A later feature-module split is allowed,
not required; no code move in this pass.

## How to use this doc

- **Reading for the first time?** Start with the TL;DR per concern, then read the open questions.
- **Doing audit #103?** Each concern has a "What the audit (#103) should do" subsection. Follow those. Do NOT scope-creep into solving the design questions.
- **Implementing a new feature in Telegram Service?** Check concern #1 (will this be a proxy or our-own endpoint?) before writing code.
- **Setting up CI e2e for Telegram?** See concern #2 — this is the blocker.
- **Refactoring the CMS ↔ Telegram flow?** See concern #3 — both sides need updating in lockstep. Note: current state is **leaf** (one-way); future state (post-#4) is **bidirectional**.
- **Designing message ingestion flow?** See concern #4 — direct write from telegram-service to cms-service is the future direction.

## Related docs

- `docs/services/TELEGRAM.md` — service overview, proto domains, schema
- `docs/telegram/CHANNEL_SERVICE_MAP.md` — Decision #2: channel service split kept; ownership map and call direction
- `apps/backend/telegram-service/AGENTS.md` — file-level map
- `apps/backend/cms-service/AGENTS.md` — CMS side, references the bidirectional interaction
- `docs/PRODUCTION_READINESS.json` → `untracked.api-gateway-domains.telegram`, `untracked.backend-services.telegram-service` — scoreboard entries (currently 0/100)
- `docs/CHECKLISTS/SERVICE_READINESS.md` — audit rubric
- `docs/CHECKLISTS/FRONTEND_READINESS.md` — if a frontend feature touches these
- `TASKS/103-telegram-readiness-audit.md` (TO BE CREATED) — audit task
- `modules/proxy-client-module/AGENTS.md` — proxy module reference

## Versioning

| Date       | Author        | Change                                                  |
| ---------- | ------------- | ------------------------------------------------------- |
| 2026-08-27 | Project owner | Added concern #4 (direct write Telegram → CMS) — missed in initial 3-concern list. Concern #3 reframed as "current leaf, future bidirectional". |
| 2026-08-26 | Project owner | Initial — 3 concerns captured from pre-audit discussion. Concern #3 verified by #103 audit (telegram-service is currently a leaf). |
