# Task #241: site Lighthouse a11y 1.0 (touch targets)

**Status**: In Progress
**Branch**: `feature/241-site-target-size`
**Source**: #236 deferred the only failing Lighthouse a11y audit on the site —
`target-size`: the header's inline links are smaller than the 24×24 px
minimum (WCAG 2.5.8). The gate was pinned at a11y ≥ 0.95 to pass.

## Problem

`lhci autorun` reports accessibility **95** on all four public pages; every
other category is 100. The single failing audit is `target-size`, so the
Quality Gate threshold cannot move to 1.0 and a real regression could hide
behind the 5-point slack.

## Plan

1. Reproduce: `pnpm --filter @kvads/site build && pnpm --filter @kvads/site
   exec lhci autorun`, extract the failing nodes from `.lighthouseci/lhr-*.json`.
2. Fix the offending controls in the layout (`Navbar.astro` / footer): give
   the links a ≥24×24 px hit area (padding or `min-h/min-w`) without changing
   the visual rhythm; keep visible focus styles.
3. Re-run LHCI until accessibility is 1.0 on all four URLs.
4. Raise `categories:accessibility` in `lighthouserc.cjs` to `1.0`.
5. Update `docs/frontend/SITE.md` (gate description + the closure note).

## Done criteria

- `lhci autorun` passes with a11y = 1.0, BP/SEO ≥ 0.9, on `/`, `/about`,
  `/ru/`, `/ru/about`.
- Threshold raised to 1.0 in `lighthouserc.cjs`.
- Site check/lint/e2e stay green; no visual regressions in the header.
- `target-size` no longer appears in the report.

## Non-goals

- The authenticated app (Lighthouse there needs a seeded session, separate T3).
- Redesigning the header.
