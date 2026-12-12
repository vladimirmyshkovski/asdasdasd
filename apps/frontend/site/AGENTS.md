# AGENTS.md — Public Site (@kvads/site)

## OVERVIEW

Public marketing site for KVADS. Astro 4 SSR (`output: 'server'`), bilingual
en/ru. No auth, no dashboards, no business logic. ~30 src files.

## STRUCTURE

```
apps/frontend/site/
├── astro.config.mts        # single config (site URL, adapter, i18n)
├── src/
│   ├── middleware.ts       # security headers (CSP/HSTS/nosniff/frame/referrer)
│   ├── i18n/               # en.json, ru.json, index.ts (useTranslations) + test
│   ├── assets/             # local hero/card SVGs (astro:assets)
│   ├── layouts/Layout.astro
│   ├── pages/              # index, about, 404, 500, robots.txt, sitemap.xml, ru/
│   ├── components/base/    # Footer, Toast
│   ├── components/pages/   # Navbar, About, Cards, index/Hero
│   └── utils/              # posthog.ts, observability.ts
├── scripts/check-bundle.mjs
└── .env.example
```

## ENTRY POINTS

- **Dev**: `pnpm --filter @kvads/site start:dev` — `astro dev` on :2999
- **Build**: `pnpm --filter @kvads/site build` — `dist/server/entry.mjs`
- **Docker**: `docker build -f apps/frontend/site/Dockerfile .`
- **Routes**: `/`, `/about`, `/404`, `/500`, `/ru`, `/ru/about`, `/ru/404`,
  `/robots.txt`, `/sitemap.xml`

## WHERE TO LOOK

| Concern | File |
|---------|------|
| Full docs | `docs/frontend/SITE.md` |
| SEO / hreflang / JSON-LD | `src/layouts/Layout.astro` |
| Security headers | `src/middleware.ts` |
| Translations | `src/i18n/{en,ru}.json` + `useTranslations()` |
| Analytics / web-vitals | `src/utils/posthog.ts`, `src/utils/observability.ts` |
| Env vars | `.env.example` |

## CONVENTIONS

- **Path aliases**: `@components/`, `@layouts/`, `@utils/`, `@common/` — use them
- **Theme**: DaisyUI `corporate` via `<html data-theme="corporate">`
- **Layout**: always wrap pages in `<Layout title description>` (or `noindex`)
- **i18n**: en = no prefix, ru = `/ru`; use `getRelativeLocaleUrl()` and
  `useTranslations(Astro.currentLocale)`; no hardcoded UI strings
- **PostHog**: never import `posthog-js` statically; use `captureEvent()`
- **Lint**: `pnpm --filter @kvads/site lint` (ESLint + Prettier check). ESLint
  extends `plugin:astro/jsx-a11y-recommended` — the a11y rules are the automated
  WCAG gate, do not disable them to make a change pass.
- **Types**: `pnpm --filter @kvads/site check` (`astro check`, strict TS)

## ANTI-PATTERNS

- DONT add DB imports or server-side data fetching (no Gel, no gRPC, no EdgeQL)
- DONT add auth logic — Login is a link to `PUBLIC_APP_URL`
- DONT use `set:html` / `innerHTML` with user or CMS content (T1 XSS class)
- DONT add `export const prerender = true` — middleware headers do not run for
  prerendered pages at runtime
- DONT remove the SSR adapter or the middleware header block
- DONT commit `.astro/` or `dist/`

## COMMANDS

```bash
pnpm --filter @kvads/site start:dev     # :2999
pnpm --filter @kvads/site lint          # eslint + prettier --check
pnpm --filter @kvads/site check         # astro check
pnpm --filter @kvads/site test          # node:test (i18n + layout a11y contract)
pnpm --filter @kvads/site build         # astro build
pnpm --filter @kvads/site check:bundle  # JS budget (after build)
```

## NOTES

- CI runs `check`, `test`, `build`, `check:bundle` in the quality gate
- CSP keeps `script-src 'unsafe-inline'` for ViewTransitions (T3: nonces)
- `sitemap.xml` / `robots.txt` are SSR endpoints using `Astro.site`
- Analytics is disabled when `PUBLIC_POSTHOG_API_KEY` is empty; the PostHog
  chunk is then tree-shaken out of the client bundle
- Content collections were removed; re-add with real pages, not scaffolding
