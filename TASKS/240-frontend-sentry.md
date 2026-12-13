# Task #240: Sentry error tracking for both frontends

**Status**: Done
**Branch**: `feature/240-frontend-sentry`
**Source**: readiness T3 §10 — site `+2` "Sentry-style error tracking with
releases", app `+2` "Sentry-style error tracking with source maps". The
backend already has `modules/sentry-module`; the Astro apps report nothing.

## Problem

A client-side or SSR exception in `@kvads/site` / `@kvads/app` disappears.
There is no release tagging, no source maps, no way to see a production error
before a user reports it.

## Plan

1. Add `@sentry/astro` (dependency — the SSR entry imports it at runtime,
   `pnpm --prod deploy` must keep it) to both apps.
2. `astro.config.mts`: include the integration **only when
   `PUBLIC_SENTRY_DSN` is set at build time**. Without a DSN the SDK is not
   bundled at all, so local/CI builds, bundle budgets and Lighthouse stay
   unchanged.
   - `release: { name: PUBLIC_SENTRY_RELEASE }` (falls back to the git SHA
     auto-detection of the plugin).
   - Source maps: plugin defaults (hidden maps; upload when
     `SENTRY_AUTH_TOKEN`/`SENTRY_ORG`/`SENTRY_PROJECT` are present).
     `errorHandler` downgrades upload problems to a warning, so a token-less
     build still succeeds.
3. Site middleware: when the DSN is set, add its origin to `connect-src` so
   the CSP does not block the transport (the app already allows `https:`).
4. Dockerfiles for both apps: `ARG PUBLIC_SENTRY_DSN` /
   `PUBLIC_SENTRY_RELEASE` in the builder stage; `build.yml` passes
   `vars.PUBLIC_SENTRY_DSN` (empty = disabled) and
   `vars.PUBLIC_SENTRY_RELEASE`.
5. `.env.example` for both apps, `docs/frontend/SITE.md`,
   `docs/frontend/APP.md`, `docs/DEPENDENCIES.md`, `docs/CONFIGURATION.md`.

## Done criteria

- With no DSN: build output contains no `@sentry` bundle, all existing gates
  pass.
- With `PUBLIC_SENTRY_DSN` set: client and server init point at that DSN,
  `release` is injected, `/` CSP allows the DSN origin.
- `astro check`, lint, build, bundle budget, Lighthouse and the e2e smoke
  stay green.
- No secret is committed; the DSN is public by design.

## Result (PR #293, squash `4dd040de6`)

- `@sentry/astro ^11.27` added to `@kvads/site` and `@kvads/app`; the
  integration is only constructed when `PUBLIC_SENTRY_DSN` is set at build
  time, so default builds ship no Sentry code (verified: 0 `sentry` refs in
  `dist/` for both apps).
- `PUBLIC_SENTRY_RELEASE` (falls back to the git SHA), source maps uploaded
  only with `SENTRY_AUTH_TOKEN`/`SENTRY_ORG`/`SENTRY_PROJECT`, `errorHandler`
  downgrades upload failures to warnings.
- Site CSP `connect-src` gains the DSN origin; the app already allows `https:`.
- Docker `ARG`/`ENV` in both frontend Dockerfiles; `build.yml` passes
  `vars.PUBLIC_SENTRY_DSN`/`PUBLIC_SENTRY_RELEASE` (empty = disabled).
- Verified with a dummy DSN: release sha + DSN in the bundle, ingest origin in
  the CSP, `pnpm --prod deploy` boots for both apps; site e2e 8/8, LHCI
  100/100/100/100, app budget ok, site+app lint and `check` green.

## Non-goals

- Creating the Sentry project / uploading a real DSN (ops action).
- Session replay, tracing tuning, user feedback widget.
- Replacing `modules/sentry-module` on the backend.
