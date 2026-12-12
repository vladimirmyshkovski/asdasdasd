# Task #225: site §6 — prefers-reduced-motion + automated a11y gate

**Status**: In Progress
**Branch**: `feature/225-site-a11y`
**Source**: `docs/PRODUCTION_READINESS.json` → site `t3_backlog` §6
("prefers-reduced-motion and automated a11y test");
`docs/audits/frontend-site-reaudit-2026-12-10.md` row 6 (8/10: −1 no reduced
motion, −1 no automated a11y test).

---

## Problem

The site animates (Astro `<ViewTransitions />`, DaisyUI/Tailwind transitions,
smooth scroll) and ignored the OS "reduce motion" setting, which fails
WCAG 2.3.3. The only a11y tooling was `eslint-plugin-jsx-a11y` in
devDependencies — never enabled, and it does not parse `.astro` files.

## Changes

- `Layout.astro` — global `@media (prefers-reduced-motion: reduce)` block:
  animations/transitions collapse to `0.01ms`, `scroll-behavior: auto`, and the
  `::view-transition-*` cross-fade is disabled.
- `.eslintrc.cjs` — extends `plugin:astro/jsx-a11y-recommended`: 34 a11y rules
  now run on every `.astro` component as part of `pnpm lint` and the quality
  gate. The existing tree passes with 0 violations (no rule suppressed).
- `src/layouts/layout.a11y.test.ts` — `node:test` contract: the reduced-motion
  block, the `::view-transition` rule, the skip link (`href="#main"`) and the
  `<main id="main">` landmark stay in place. Wired into `pnpm test`, which the
  quality gate already runs.
- `AGENTS.md` — lint/test notes so the a11y gate is not disabled casually.

## Non-goals

- Browser-based axe scan (needs a Playwright + served-site harness the site does
  not have; the lint rules cover the static violations this audit listed).
- CSP nonces (§8) and Lighthouse (§7) stay open.

## Validation

- `pnpm --filter @kvads/site test` — 5 tests pass
- `pnpm --filter @kvads/site lint` — 0 errors, prettier clean
- `pnpm --filter @kvads/site check` — 0 errors/warnings/hints
- `pnpm --filter @kvads/site build` + `check:bundle` — green
- `pnpm readiness:check:ci` — no regressions
