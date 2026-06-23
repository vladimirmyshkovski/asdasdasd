# AGENTS.md

High-signal reference for the publications viewer.

## OVERVIEW

Smallest frontend in monorepo ~31 src files. SSR Astro, HTMX for interactivity, Tailwind + daisyUI, i18n (en/ru). Production. Port 4321.

## STRUCTURE

```
src/
  pages/            # File-based routes
    index.astro     # Table listing
    [id]/
      index.astro   # Single row detail
      form.astro    # Edit form (PUT) in modal
      test.astro    # OOB swap fragment
      update.astro  # Inline editable row
      update.ts     # PUT handler
  layouts/
    Layout.astro    # Single BaseLayout (corporate theme)
  components/
    table/          # Table, header, footer, row, swapped variants
    form/           # Login-like form
    modal/          # Modal + ModalButton (HTMX-driven)
  common/constants/ # BASE_API_URL, BASE_URL
  i18n/             # en.json (empty), ru.json (empty)
  middleware.ts     # Strips CSS/JS on HTMX fragment requests
```

## ENTRY POINTS

| Path | File | Purpose |
|------|------|---------|
| `/` | `pages/index.astro` | Table listing |
| `/[id]` | `pages/[id]/index.astro` | Single row |
| `/[id]/form` | `pages/[id]/form.astro` | Modal edit form |
| `/[id]/test` | `pages/[id]/test.astro` | OOB swap fragment |
| `/[id]/update` | `pages/[id]/update.ts` | Inline edit handler |

## WHERE TO LOOK

- **Layout**: `Layout.astro` -- HTML shell, daisyUI corporate theme
- **Interactivity**: HTMX (no React/Vue/Svelte). From unpkg CDN
- **Styling**: Tailwind utility classes in `.astro` files, daisyUI
- **i18n**: `astro-i18n`, config in `astro.i18n.config.ts`
- **API base URL**: `src/common/constants/index.ts`
- **Middleware**: `middleware.ts` strips inline style/script on fragment requests
- **Docker**: Single-stage Alpine, `npm run build`, `node ./dist/server/entry.mjs`, 4321

## CONVENTIONS

- `camelCase` for TypeScript (per root AGENTS.md)
- `.astro` files: frontmatter (`---`) + template HTML
- Path aliases: `@components/`, `@layouts/`, `@utils/`, `@store/`, `@common/`, `@content/`
- HTMX attributes for all dynamic behavior
- Tailwind utility classes only -- no separate CSS files
- Route handlers in `.ts` files alongside `.astro` pages

## ANTI-PATTERNS

- Hardcoded `localhost:4322` in multiple files. Extract to constants.
- Commented-out PUT handler in `form.astro`. Remove if unused.
- Empty i18n stubs (`{}`). Fill or remove.
- Inconsistent imports (aliases vs relative). Use aliases.
- `update.ts` accepts unused `cookies` param.

## COMMANDS

```bash
pnpm --filter @kvads/publications dev     # dev on :4321
pnpm --filter @kvads/publications build   # SSR build
pnpm --filter @kvads/publications preview # preview production build
```

## NOTES

SSR mode (`output: 'server'`). Node standalone adapter, Netlify fallback. No generated files, proto, or edgeql deps. Pure frontend. If `docs/frontend/PUBLICATIONS.md` exists, read before editing. See root `AGENTS.md` + `docs/AGENT_RULES.md` for workspace/git conventions.
