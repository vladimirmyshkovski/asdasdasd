# Task #232: Astro major upgrade (app 3 → 7, site 4 → 7)

**Status**: Planned
**Source**: `docs/DEPENDENCIES.md` frontend section; the advisories that
task #231 cannot patch (`astro`, `vite`, `devalue`, `@astrojs/node`).

---

## Problem

After #231 the remaining high/critical frontend advisories are all pinned by
the framework itself:

| Advisory | Patched in | Current |
|----------|-----------|---------|
| `astro` (multiple) | 4.16.18 / 5.15.8 / 6.x / 7.2.8 | app 3.6.5, site 4.0.3 |
| `vite` | 5.4.9 / 6.4.4 | app 4.x (via Astro 3) |
| `devalue` | 5.9.3 | app 4.3.3 (via Astro 3) |
| `@astrojs/node` | 11.1.3 | app 6.1.0, site 7.0.4 |

They cannot be fixed with `pnpm.overrides` — Astro 3/4 APIs do not run on
Vite 5/6 or `@astrojs/node` 11.

## Plan (not started)

1. Site first (smaller, 5 pages, Astro 4 → 7): `astro@7`, `@astrojs/node@11`,
   `@astrojs/netlify@8`, `@astrojs/tailwind` → Tailwind 4 integration or
   `@tailwindcss/vite`, check `ViewTransitions` → `ClientRouter`,
   `output`/`adapter` changes, Node 22.9 already satisfied.
2. App after site is green: Astro 3 → 7, 89 pages. Expect
   `Astro.glob` removal, `astro:assets` changes, middleware API, HTMX/Quill
   bootstrap still inline (CSP nonce task is separate).
3. Tailwind 3 → 4 and daisyUI 2 → 5 are separate majors; decide whether they
   ride along or stay.

## Non-goals

- Tailwind/daisyUI majors unless the Astro upgrade forces them.
- The nonce-CSP, Lighthouse, Sentry and a11y T3 items.

## Validation

- site: `lint`, `check`, `test`, `build`, `check:bundle`, smoke on :2999
- app: `lint`, `test`, `build`, `check:bundle`, smoke on :3000 (auth flow)
- `pnpm audit --prod --audit-level=high` — frontend advisories cleared
- `pnpm readiness:check:ci` — no regressions
