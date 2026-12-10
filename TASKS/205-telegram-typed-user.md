# Task #205: Telegram gateway typed user payloads

**Status**: In Progress
**Branch**: `feature/205-telegram-typed-user`
**Depends on**: nothing

---

## Problem

Every telegram REST controller and GQL resolver declared its JWT user
parameter inline as `{ token: string; account: string }` — 34 occurrences in
7 files. The same shape already exists as `JwtUserPayload` in
`@auth/types/jwt-user.payload` and is used by the cms resolvers. Inline
literals drift silently: a rename in the decorator payload would keep
compiling here.

## Scope

Replace the inline annotation with `JwtUserPayload` and add the import in:

| File | Occurrences |
| --- | --- |
| `telegram/channel/channel.resolver.ts` | 10 |
| `telegram/app/app.resolver.ts` | 11 |
| `telegram/app/app.controller.ts` | 5 |
| `telegram/app/telegram-proxy.controller.ts` | 2 |
| `telegram/auth/auth.resolver.ts` | 2 |
| `telegram/auth/legacyauth.controller.ts` | 2 |
| `telegram/auth/legacyauth.resolver.ts` | 2 |

Type-only change: decorators (`@JwtUser`, `@GqlUser`) and runtime stay as-is.

## Acceptance

- [x] no `{ token: string; account: string }` left in `src/telegram` (0 occurrences)
- [x] `pnpm --filter @kvads/api-gateway lint` — green (0 errors, 12 pre-existing warnings)
- [x] `pnpm --filter @kvads/api-gateway build` — green
