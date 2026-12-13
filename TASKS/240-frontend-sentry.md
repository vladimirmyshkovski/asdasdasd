# Task #240: Sentry error tracking for both frontends

**Status**: In Progress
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
   - `sourcemaps: { delete: false }`? No — default behaviour: the plugin
     emits hidden source maps and uploads them when `SENTRY_AUTH_TOKEN` is
     present; `errorHandler` downgrades upload problems to a warning so a
     token-less build still succeeds.
3. Site middleware: when the DSN is set, add its origin to `connect-src` so
   the CSP does not block the transport (the app already allows `https:`).
4. Dockerfiles for both apps: `ARG PUBLIC_SENTRY_DSN` /
   `PUBLIC_SENTRY_RELEASE` in the builder stage; `build.yml` passes
   `secrets.PUBLIC_SENTRY_DSN` (empty = disabled) and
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

## Non-goals

- Creating the Sentry project / uploading a real DSN (ops action).
- Session replay, tracing tuning, user feedback widget.
- Replacing `modules/sentry-module` on the backend.
