# Task #190: cms-service type/error closure + readiness re-audit

**Status**: Done — merged in PR #234
**Branch**: `feature/190-cms-type-error-closure`
**Source**: [`docs/audits/cms-service-reaudit-2026-12-10.md`](../docs/audits/cms-service-reaudit-2026-12-10.md)

---

## Problem

After the T1 wave (#228–#231) and the T2 backlog (#232–#233), the cms-service
still carried dead architecture and untyped domain errors: the whole
`publication/builder/` pattern was unreachable (and its `componentList: any`
was the last `any` in the service), `handleGetContentErrors` threw plain
`Error`, and the global RPC filter had no Sentry capture or correlation id —
the two named gaps from audit §7.

## Scope

1. **Delete dead code** — remove `src/publication/builder/` (builder, director,
   standard builder) and its `AGENTS.md` mention.
2. **Typed errors** — `handleGetContentErrors` throws `CmsServiceError` with
   `CONTENT_DOES_NOT_EXIST` / `UNRECOGNIZED`.
3. **Observability** — add `captureException(error, tags)` to
   `@kvads/sentry-module`; log unexpected RPC errors with a correlation id and
   capture them in Sentry; add `CorrelationIdInterceptor` (`x-request-id`,
   generated when absent) using `AsyncLocalStorage`.
4. **Re-audit** — score §1-21 against the current code, confirm the four T1 are
   closed, add the `cms-service` domain to `docs/PRODUCTION_READINESS.json` and
   the mirror.

## Acceptance

- [x] `pnpm --filter @kvads/cms-service test` — 12 suites / 49 tests green
- [x] `pnpm --filter @kvads/cms-service exec tsc --noEmit` — 0 errors
- [x] `pnpm --filter @kvads/cms-service lint` — 0 errors
- [x] `pnpm --filter @kvads/cms-service build` — green
- [x] `pnpm --filter @kvads/sentry-module build` — green
- [x] `pnpm test:e2e:local:teardown` — full suite green
- [x] `node scripts/readiness-check.js` — scoreboard updated, no regression

## Result

**86/100, 0 open T1 — production-ready.** Remaining items are T3 hardening
(TLS, throttles, payload validation, metrics, service split, financial
idempotency keys, F21).
