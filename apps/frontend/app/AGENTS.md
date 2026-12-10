# AGENTS.md — `@kvads/app` (Astro Main App)

## OVERVIEW

- Astro 3 SSR admin client (CMS / Telegram / payments), single locale (en)
- Port: **3000** (dev), **4321** (Docker entry `dist/server/entry.mjs`)
- Auth: Gel (EdgeDB) PKCE in `src/middleware.ts`; session cookie
  `edgedb-auth-token` (HttpOnly, Secure, SameSite=Strict, 8h) + idle cookie
  `kvads-last-seen` (30 min)
- Output: `server` via `@astrojs/node` standalone
- Status: production-ready (88/100 re-audit 2026-12-10, 0 open T1)

## STRUCTURE

```
src/
├── common/constants/   components/ (base, cms, telegram, media, payment)
├── layouts/ (Dashboard, Layout)   pages/ (13 route groups)
├── store/ (nanostores)            utils/ (cookies, posthog, observability, sanitize)
├── middleware.ts                  env.d.ts
pages/ groups: auth/ cms/ customroles/ invitations/ media/
  members/ organizations/ payments/ teams/ telegram/ + 404 500 index robots.txt
```

## ENTRY POINTS

- **`src/middleware.ts`** — PKCE gate, security headers (CSP/HSTS/COOP/etc.),
  idle timeout; public: `/auth/*`, `/robots.txt`, `/favicon.svg`,
  `/apple-touch-icon.png`, `/_astro/*`
- **`src/pages/index.astro`** — authenticated landing page
- **`src/pages/auth/callback/index.astro`** — code→token exchange, org redirect
- **`dist/server/entry.mjs`** — Docker runtime entry

## WHERE TO LOOK

| Task | Path |
|------|------|
| Add a page | `src/pages/` (file-based routing) |
| Auth flow | `middleware.ts` + `pages/auth/` + `utils/cookies.ts` |
| Telegram views | `pages/telegram/` + `components/telegram/` |
| CMS | `pages/cms/` + `components/cms/` |
| State | `src/store/` (nanostores) |
| Analytics / RUM | `src/utils/posthog.ts`, `src/utils/observability.ts` |
| Sanitizing CMS HTML | `src/utils/sanitize.ts` |
| HTMX fragments | Middleware strips CSS/JS — see `middleware.ts` comment |

## CONVENTIONS

- **camelCase** for TS identifiers (see `docs/AGENT_RULES.md` Rule 8)
- **Astro** (`.astro`) > JSX/React unless client interactivity required
- **Vite aliases** (tsconfig paths too): `@components`, `@layouts`, `@utils`,
  `@store`, `@common`, `@content`
- **State**: nanostores only, NOT React context or raw signals
- **Styling**: Tailwind + daisyui + `@tailwindcss/typography` + Flowbite
- **i18n**: NOT here — single-locale admin app; `lang="en"` is intentional
- **HTMX fragments**: HTML-only responses (no CSS/JS bundles)
- **File editing**: 4–5 files per pass (per `docs/AGENT_RULES.md`)

## ANTI-PATTERNS

- No i18n here — belongs in `@kvads/site`
- No React/Vue/Svelte unless `.astro` cannot handle the interactivity
- Do NOT bypass middleware PKCE auth flow
- Do NOT add `console.log` (ESLint `no-console` allows only `error`/`warn`)
- Do NOT render untrusted HTML without `sanitizePublicationHtml()`
- Do NOT use `pnpm build` (parallel) — use `pnpm --filter @kvads/app build`
- Do NOT store secrets in `.astro` frontmatter — they leak to client bundles
- Do NOT import `@kvads/gql` in client scripts — server-side only

## COMMANDS

```bash
pnpm --filter @kvads/app dev           # astro dev on :3000
pnpm --filter @kvads/app lint          # eslint
pnpm --filter @kvads/app test          # node:test (sanitizer)
pnpm --filter @kvads/app build         # astro build → dist/
pnpm --filter @kvads/app check:bundle  # client JS budget (gzip)
```

Root build: `pnpm build:sequential` (depends on `@kvads/gql` build first).

## NOTES

- Dockerfile pre-builds `@kvads/gql` before app build
- HTMX + hyperscript loaded in layouts (`defer`, unpkg); Quill from jsDelivr
- `astro-check` is not gated in CI: ~75 pre-existing type errors (T3)
- CSP keeps `'unsafe-inline'` for ViewTransitions + Quill bootstrap (T3)
- `GRAPHQL_API_URL` / `GEL_AUTH_BASE_URL` / `PUBLIC_SITE_URL` documented in
  `.env.example`; see `docs/frontend/APP.md`
