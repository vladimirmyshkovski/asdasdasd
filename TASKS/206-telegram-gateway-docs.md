# Task #206: Telegram gateway subdomain documentation

**Status**: Done — merged in PR #250
**Branch**: `feature/206-telegram-gateway-docs`
**Depends on**: nothing

---

## Problem

The telegram-gateway §13 audit line deducts a point for "no per-subdomain
JSDoc/README": `telegram/AGENTS.md` describes the domain as a whole, and
`docs/telegram/grpc/*.md` documents the telegram-service contracts, but
nothing maps **which gateway surface exposes which RPC and under what guard**.
The §4 audit line is also stale: it asks for throttles on
sendMessage/join/leave/forward proxy endpoints that the api-gateway does not
expose (they are telegram-service RPCs).

## Scope

- **New** `docs/telegram/GATEWAY_SUBDOMAINS.md` — per-subdomain map (app,
  proxy, auth, legacyauth, channel, bot): REST routes, GQL resolvers, auth
  mechanism, required permissions, downstream gRPC service, and the
  "not exposed by the gateway" section.
- **`apps/backend/api-gateway/src/telegram/AGENTS.md`** — link the new map.
- **`docs/PRODUCTION_READINESS.json`** — remove the §13 item; remove the
  stale §4 item (no gateway route exists); add the discovered §3 gap (GQL
  telegram resolvers are `GqlAuthGuard`-only) as an unscored backlog item.
- **`docs/PRODUCTION_READINESS.md`** — milestone entry with the evidence.

## Acceptance

- [x] every subdomain has REST/GQL/guard/permission/downstream documented
- [x] §4 claim verified against the code (0 grep hits for the four RPCs in api-gateway)
- [x] GQL permission gap recorded in the backlog (tenant-neutral wording)
- [x] readiness JSON parses, no dead links

## Result

Merged in PR #250 (`3626889c5`). Docs only; score stays 85 pending a re-audit.
The next telegram item is the GQL permission gate recorded above.
