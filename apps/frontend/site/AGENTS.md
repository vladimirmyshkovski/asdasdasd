# AGENTS.md — Public Site (@kvads/site)

## OVERVIEW

Public marketing site for KVADS. First-contact surface for prospects. Astro 4 SSR (not static). Bilingual en/ru. No auth, no dashboards, no business logic. 44 src files, production.

## STRUCTURE

```
apps/frontend/site/
├── astro.config.mts        # SSR :2999 | Netlify | i18n en/ru
├── tailwind.config.cjs      # daisyUI (corporate theme)
├── Dockerfile               # multi-stage, Node :4321
├── src/
│   ├── pages/               # index, 404 (en + ru/), ru/about
│   ├── components/
│   │   ├── base/            # Alert, Footer, Navbar, Drawer, Toast, LanguageSwitcher
│   │   └── pages/           # Cards, Hero, Login, page Navbar
│   ├── layouts/             # Layout.astro (Alert+Footer+PostHog+VT), Default.astro (minimal)
│   ├── content/             # Astro CC: blog, newsletter, authors (Zod schemas)
│   ├── i18n/                # en.json, ru.json (both empty `{}`)
│   ├── utils/posthog.ts     # client-side PostHog init
│   └── common/constants/    # APP_BASE_API_URL
```

## ENTRY POINTS

- **Dev**: `pnpm --filter @kvads/site start:dev` — `astro dev` on :2999
- **Build**: `pnpm --filter @kvads/site build` — `astro build` → `dist/server/entry.mjs`
- **Docker**: build from repo root: `docker build -f apps/frontend/site/Dockerfile .`
- **Routes**: `/` (en), `/404`, `/ru/`, `/ru/about`, `/ru/404`

## WHERE TO LOOK

| Concern         | File                                                            |
| --------------- | --------------------------------------------------------------- |
| Full docs       | `docs/frontend/SITE.md`                                         |
| Config          | `astro.config.mts`, `tailwind.config.cjs`, `tsconfig.json`      |
| Layout chrome   | `src/layouts/Layout.astro`                                      |
| Content schemas | `src/content/schemas/*.schema.ts`                               |
| i18n            | `astro.i18n.config.ts`, `src/i18n/*.json`, `astro:i18n` virtual |
| Analytics       | `src/utils/posthog.ts`                                          |
| Routes          | `src/pages/`                                                    |

## CONVENTIONS

- **Path aliases**: `@components/`, `@layouts/`, `@utils/`, `@common/`, `@content/` — use them, not relative paths
- **Theme**: DaisyUI `corporate` via `<html data-theme="corporate">`
- **Layout**: always wrap pages in `<Layout title="...">` (or `Default.astro` for minimal pages)
- **i18n**: en = no prefix, ru = `/ru` prefix. Use `getRelativeLocaleUrl()` from `astro:i18n`
- **PostHog**: init via `initPostHog()` in Layout head script, SSR-guarded
- **ViewTransitions** (`<ViewTransitions />`) in Layout.astro — keep `<head>` stable across pages
- **Lint**: Prettier only (no ESLint runner for site). Check via `pnpm lint` (prettier)

## ANTI-PATTERNS

- DONT add DB imports or server-side data fetching (no Gel, no gRPC, no EdgeQL — site is a content-only SSR app)
- DONT add auth logic — the site is public, login is a link to `/auth/login`, not a form
- DONT use `src/components/base/` components blindly — Alert, Drawer, LanguageSwitcher are placeholders not wired into Layout
- DONT break ViewTransitions — keep `<head>` structure identical across page transitions
- DONT commit `.astro/` or `.astro-i18n/` generated dirs (they are gitignored)
- DONT remove the SSR adapter — site runs on `output: 'server'`, not static

## COMMANDS

```bash
pnpm --filter @kvads/site start:dev     # dev server :2999
pnpm --filter @kvads/site build         # production build
pnpm --filter @kvads/site lint          # prettier check
pnpm --filter @kvads/site lint:fix      # prettier --write
pnpm --filter @kvads/site i18n:sync     # regen i18n types
```

## NOTES

- `src/components/base/` has several unwired components (Alert empty, Drawer unused, LanguageSwitcher handler is TODO)
- Content collections (blog, newsletter, authors) are registered but have zero pages using `getCollection()`
- `en.json` and `ru.json` are empty — translations not yet populated
- 404 pages are placeholders (`<h1>404!</h1>`)
- Cross-package imports from `@kvads/shared-frontend` exist (commented out)
- Docker port is 4321, dev port is 2999
- See `docs/frontend/SITE.md` for the full reference — this file is a telegraphic summary
