# Telegram Service — Architecture Concerns

> **Owner:** Project owner / Telegram Service audits
> **Status:** Design-level concerns identified; no decisions made yet.
> **Last updated:** 2026-08-26

Three forward-looking concerns that affect any audit, refactor, or new feature work on Telegram Service (`apps/backend/telegram-service/` and `apps/backend/api-gateway/src/telegram/`).

These were surfaced by the project owner during pre-audit review. They are **not** defects — they are structural design questions whose answers shape how Telegram Service should be audited, tested, and extended.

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

## 3. Bidirectional Telegram ↔ CMS Service Interaction

### Problem (REVISED 2026-08-26)

**Update from #103 audit:** Telegram Service does **NOT** directly call CMS Service at runtime. The "bidirectional coupling" assumption was incorrect.

**Verified runtime call graph:**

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

- **api-gateway → telegram-service**: yes (5 client options in api-gateway/telegram)
- **api-gateway → cms-service**: yes (existing)
- **cms-service → telegram-service**: **yes** (5 client options in `apps/backend/cms-service/src/common/options/client.options.ts`: auth, legacyauth, app, channel, post)
- **telegram-service → anything else**: **NO.** Confirmed via `grep -rln 'ClientGrpc\|getOptions\|parseGRPCResponse' apps/backend/telegram-service/src/` → 0 results. Telegram-service is a **leaf service** in the dependency graph.

**The "bidirectional" coupling is at the data-model level, not at runtime:**

- CMS publication flow → calls telegram-service (forward messages).
- Telegram content ingestion → writes to local DB (`TelegramPost`, `TelegramMessage`).
- cms-service reads Telegram data via **its own copy** in cms-service DB (synced via... TBD, possibly the same EdgeQL transactions or eventual consistency).

**Flow example (post publication, simplified):**
```
CMS OrderService.publish()
  → TelegramService.sendMessageToChannelsByChannelId()   [gRPC, CMS → telegram-service]
    → grammy client.sendMessage()                        [MTProto → Telegram]
      → DB write in telegram-service                     [TelegramMessage]
        → Bull job fired                                 [consumer queue]
          → handler writes to telegram-service DB only  (NOT back to cms-service)
            → cms-service polls or syncs separately     (TBD mechanism)
```

**Implications:**

- The runtime coupling is **one-way at the gRPC level** (cms-service → telegram-service, not the reverse).
- But the **logical coupling** is bidirectional: data flows from telegram into CMS-owned concepts (Content, Post).
- A separate task is needed to document the data-sync mechanism (poll? event bus? direct DB read from gel?).
- The "bidirectional" worry in the original concern was overblown — the actual coupling is simpler.

### Open questions (need decision)

1. **Data-sync mechanism**: How does cms-service get Telegram-side data (TelegramPost, TelegramMessage)? Poll? Event? Direct gel cross-schema read? Same EdgeDB instance, different schemas?
2. **Where is the integration contract documented?** cms-service consumes telegram protos via `@kvads/proto`. Is there a single doc that maps which cms-service methods call which telegram-service methods?
3. **Idempotency**: If CMS calls Telegram, Telegram fails mid-way, what state is CMS in? Are retries safe?
4. **Failure modes**: If Telegram Service is down, what does CMS do? Queue? Reject? Partial publish?
5. **Migration ordering**: When data shapes change in Telegram Service or CMS, what is the migration ordering (CMS first or Telegram first)?

### What the audit (#103) did

- Verified telegram-service is a leaf service (no outbound gRPC clients).
- Mapped inbound gRPC: from api-gateway (5 options) and from cms-service (5 options).
- Documented the actual call graph in `docs/audits/telegram-honest-audit-2026-08-26.md` Part 2 §"Cross-service gRPC contract".
- Did NOT solve the data-sync mechanism question — that needs a separate research task.

### Follow-up task needed

**#103.7** — Document data-sync mechanism between telegram-service DB and cms-service DB. Investigate: gel cross-schema reads, polling jobs, event bus, or direct RPC. Single research task; output is a doc + RFC for sync strategy.

---

## How to use this doc

- **Reading for the first time?** Start with the TL;DR per concern, then read the open questions.
- **Doing audit #103?** Each concern has a "What the audit (#103) should do" subsection. Follow those. Do NOT scope-creep into solving the design questions.
- **Implementing a new feature in Telegram Service?** Check concern #1 (will this be a proxy or our-own endpoint?) before writing code.
- **Setting up CI e2e for Telegram?** See concern #2 — this is the blocker.
- **Refactoring the CMS ↔ Telegram flow?** See concern #3 — both sides need updating in lockstep.

## Related docs

- `docs/services/TELEGRAM.md` — service overview, proto domains, schema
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
| 2026-08-26 | Project owner | Initial — 3 concerns captured from pre-audit discussion |
