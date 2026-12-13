# Task #235: app a11y lint + layout test

**Status**: Done
**Branch**: `feature/235-app-a11y-lint`
**Source**: app readiness re-audit (`docs/audits/frontend-app-reaudit-2026-12-10.md`),
§6/§12 T3: "no automated a11y test". The site already runs
`plugin:astro/jsx-a11y-recommended` (#225); the app only runs
`plugin:astro/recommended`.

---

## Problem

Enabling the recommended a11y rules in the app reports **93 errors in 43
files**:

| Rule | Count | Cause |
|------|-------|-------|
| `label-has-associated-control` | 65 | DaisyUI labels (`<label class="label"><span class="label-text">…`) are not associated with their input/select; delete-confirmation labels have no control at all; icon-only labels have no text |
| `anchor-is-valid` | 22 | placeholder `<a href="#">` for social icons, dropdown items, notifications and sidebar actions |
| `no-noninteractive-tabindex` / `tabindex-no-positive` | 5 | `tabindex="1"` on the DaisyUI avatar label and dropdown `<ul>`; `tabindex="0"` on a menu `<ul>` |
| `img-redundant-alt` | 1 | `alt="user photo"` contains "photo" |

None of these are new; the app has never run the a11y rules.

## Plan

1. Add `plugin:astro/jsx-a11y-recommended` to `apps/frontend/app/.eslintrc.cjs`.
2. Associate form labels with controls (`for` + `id`); turn text-only
   confirmation labels into `<div class="label">`.
3. Convert placeholder `href="#"` anchors to `<button type="button">`
   (or real routes where they exist); keep icon-only controls labelled.
4. Replace positive `tabindex` with `0` on the interactive trigger; drop
   `tabindex` from non-interactive menus.
5. Give the table checkboxes an `aria-label`.
6. Add `layout.a11y.test.ts` for the app (skip link, main landmark, one `h1`,
   reduced motion) and include it in `pnpm --filter @kvads/app test`.
7. Drive-by: fix the `publicatiionId` select typo the label association
   exposed (the page reads `publicationId`, so the select was ignored).

## Done criteria

- `pnpm --filter @kvads/app lint` exits 0 with the a11y rules enabled.
- `pnpm --filter @kvads/app test` runs the sanitizer suite and the layout
  contract.
- `check`, `build`, `check:bundle` still pass.
- No visual change: the same DaisyUI classes and markup structure, only
  semantics/attributes.

## Non-goals

- Runtime axe/Lighthouse a11y audit (needs a browser + authenticated stack;
  separate task).
- Screen-reader/contrast manual pass documentation.
- `publications` (Astro 3, out of scope).

## Result (PR #285, squash `7472b6f09`)

- `pnpm --filter @kvads/app lint` exits 0 with
  `plugin:astro/jsx-a11y-recommended` (93 → 0 errors).
- 65 labels associated via `for`/`id`; 8 text-only confirmation labels are
  now `div`s; 22 placeholder anchors became buttons; 5 tabindex issues fixed;
  table checkboxes and icon-only buttons have accessible names.
- `publicatiionId` typo fixed — the selected publication is no longer dropped.
- `src/layouts/layout.a11y.test.ts` covers both layouts and runs in
  `pnpm --filter @kvads/app test` (7 tests total).
- Lint/Build/Readiness/Lifecycle and the PR image passed on PR #285.
