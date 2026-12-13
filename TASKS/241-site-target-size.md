# Task #241: site styling entry + Lighthouse a11y 1.0

**Status**: In Progress
**Branch**: `feature/241-site-target-size`
**Source**: #236 deferred the only failing Lighthouse a11y audit on the site —
`target-size`. Investigating it exposed the root cause: the site never
imported a Tailwind entry point, so **no CSS was shipped at all** (the page
had no stylesheet, `sr-only`/`btn`/`navbar` classes were inert, and Lighthouse
still scored 100 performance). The gate was pinned at a11y ≥ 0.95.

## Problem

`lhci autorun` reports accessibility **95** on all four public pages; every
other category is 100. The single failing audit is `target-size`, so the
Quality Gate threshold cannot move to 1.0 and a real regression could hide
behind the 5-point slack.

## Plan

1. Add `src/styles/global.css` (`@tailwind base/components/utilities`) and
   import it once in `Layout.astro`; the `postcss.config.cjs` from #232 was
   never applied to anything.
2. LHCI server: pin `HOST=127.0.0.1 PORT=4321` in `startServerCommand` — the
   standalone server otherwise binds `localhost`/`::1` on 2999 while the
   audited URLs point at 127.0.0.1:4321 (the CI pass was environmental).
3. Fix the contrast failures that appeared once styles were live: CTAs
   `btn-primary` → `btn-neutral` (corporate primary pairs 3.37:1), login
   `btn-outline` without `btn-success` (1.92:1), footer titles `opacity-100`
   (DaisyUI renders them at 60% → 3.14:1).
4. Re-run LHCI until accessibility is 1.0 on all four URLs; raise
   `categories:accessibility` to `1` in `lighthouserc.cjs`.
5. `check-bundle.mjs`: require a compiled DaisyUI stylesheet (`--rounded-btn`)
   so a missing CSS entry fails the gate instead of scoring 100 perf.
6. Update `docs/frontend/SITE.md`.

## Done criteria

- A stylesheet is shipped and imported by every page; `check:bundle` fails if
  it disappears.
- `lhci autorun` passes with a11y = 1.0, BP/SEO ≥ 0.9, perf = 100 on `/`,
  `/about`, `/ru/`, `/ru/about`.
- Threshold raised to 1.0 in `lighthouserc.cjs`; `target-size` and
  `color-contrast` no longer appear in the reports.
- Site check/lint/e2e stay green; no visual regressions in the header.
- `target-size` no longer appears in the report.

## Non-goals

- The authenticated app (Lighthouse there needs a seeded session, separate T3).
- Redesigning the header.
