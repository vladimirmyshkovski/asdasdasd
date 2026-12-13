# Task #236: Lighthouse CI for the public site

**Status**: Done
**Branch**: `feature/236-lighthouse-ci`
**Source**: site readiness re-audit (`docs/audits/frontend-site-reaudit-2026-12-10.md`),
§7/§12 T3: "no Lighthouse CI/field data" (the app is behind auth and stays
out of scope).

---

## Problem

The site is the only public frontend, yet nothing measures its Lighthouse
scores in CI. Two things block a simple `lhci autorun`:

1. The standalone server (`node dist/server/entry.mjs`) crashes locally and in
   CI: the bundle imports `cookie` as a bare specifier, and
   `shamefully-hoist=true` resolves the root `cookie@0.5.0` (pulled by the
   Astro 3 `publications` app) instead of the `cookie@2.0.2` that
   `@astrojs/node` 11 needs (`parseCookie`/`stringifySetCookie`). The Docker
   image survives only because `pnpm deploy` gives the site a private
   `node_modules`.
2. There is no `lhci` config or dependency.

## Plan

1. Add `cookie@^2.0.2` to the site `dependencies` so the standalone server
   resolves the runtime it was built against, locally and in CI.
2. Add `@lhci/cli` as a site devDependency.
3. `apps/frontend/site/lighthouserc.cjs`:
   - `startServerCommand: 'node dist/server/entry.mjs'` (port 4321),
   - URLs: `/`, `/about`, `/ru/`, `/ru/about` (the four public pages),
   - assertions: accessibility / best-practices / SEO at error threshold,
     performance as a warning (shared runners are noisy),
   - filesystem upload (no external account).
4. Quality Gate runs `lhci autorun` in the Build job, after the site build and
   bundle budget (reuses the same install).
5. Update `docs/DEPENDENCIES.md`.

## Done criteria

- `pnpm --filter @kvads/site build` + `lhci autorun` pass locally and in CI.
- Every public URL is collected with a report in `.lighthouseci/`.
- A11y/SEO/BP below the floor fail the job; performance is advisory.
- No change to site markup, routes or runtime behaviour besides the cookie
  resolution fix.

## Result (PR #286, squash `8ccdb7fc`)

- `cookie@^2.0.2` added to the site dependencies; the standalone server now
  starts locally and in CI (root `cookie@0.5.0` from Astro 3 no longer wins).
- `@lhci/cli` + `lighthouserc.cjs` audit `/`, `/about`, `/ru/`, `/ru/about`
  in the Quality Gate; a11y ≥ 0.95, BP/SEO ≥ 0.9 (errors), performance
  advisory. First run: performance 100, accessibility 95, BP 100, SEO 100.
- `docs/frontend/SITE.md` documents the gate.

## Non-goals

- Lighthouse for the authenticated app (needs a seeded session).
- Lighthouse server / trend storage (filesystem reports only).
- Field data (CrUX) — lab data only.
- `publications` (Astro 3, out of scope).
