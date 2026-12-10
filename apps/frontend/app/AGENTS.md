# AGENTS.md — `@kvads/app` (Astro Main App)

## OVERVIEW

- Astro 3 SSR app, Telegram Web Client. 226 files, 97 subdirs (largest frontend)
- Port: **3000** (dev), **4321** (Docker entry `dist/server/entry.mjs`)
- Auth: Gel (EdgeDB) — PKCE flow in `src/middleware.ts`, cookie `edgedb-auth-token` (HttpOnly)
- Output: `server` via `@astrojs/node` standalone. Status: Production

## STRUCTURE

```
src/
├── common/constants/       components/ (10 groups)  content/
├── layouts/                pages/ (13 route groups)
├── store/ (nanostores)     utils/ (cookies posthog)
├── middleware.ts            pwa.ts
pages/ groups: auth/ cms/ customroles/ invitations/ media/
  members/ organizations/ payments/ teams/ telegram/ + 401 404 index
```

**Layouts**: BaseLayout, Dashboard, Default, Layout, Layout2 — all in `src/layouts/`

## ENTRY POINTS

- **`src/pages/index.astro`** — root `/`, redirects to `/auth/signin` if no token
- **`src/middleware.ts`** — global `onRequest`: PKCE auth gate, skips `/auth/signin|signup|callback`
- **`dist/server/entry.mjs`** — Docker runtime entry

## WHERE TO LOOK

| Task | Path |
|------|------|
| Add a page | `src/pages/` (file-based routing) |
| Auth flow | `middleware.ts` + `pages/auth/` + `store/auth.ts` |
| Telegram views | `pages/telegram/` + `components/telegram/` |
| Media/CMS | `pages/media/` + `components/media/` + `pages/cms/` |
| State | `src/store/` (nanostores) |
| Analytics | `src/utils/posthog.ts` |
| HTMX fragments | Middleware strips CSS/JS — see `middleware.ts` comment |

## CONVENTIONS

- **camelCase** for all TS identifiers (see `docs/AGENT_RULES.md` Rule 8)
- **Astro** (`.astro`) > JSX/React unless client interactivity required
- **Vite aliases** (tsconfig paths too): `@components`, `@layouts`, `@utils`, `@store`, `@common`, `@content`
- **State**: nanostores only, NOT React context or raw signals
- **Styling**: Tailwind + daisyui + `@tailwindcss/typography` + Flowbite
- **i18n**: NOT here — in `apps/frontend/site`
- **HTMX fragments**: HTML-only responses (no CSS/JS bundles)
- **File editing**: 4–5 files per pass (per `docs/AGENT_RULES.md`)

## ANTI-PATTERNS

- No i18n here — belongs in `@kvads/site`
- No React/Vue/Svelte unless `.astro` cannot handle the interactivity
- Do NOT bypass middleware PKCE auth flow
- Do NOT use `pnpm build` (parallel) — use `pnpm --filter @kvads/app build` or `pnpm build:sequential` from root
- Do NOT store secrets in `.astro` frontmatter — they leak to client bundles

## COMMANDS

```bash
pnpm --filter @kvads/app dev        # astro dev on :3000
pnpm --filter @kvads/app build      # astro build → dist/
pnpm --filter @kvads/app preview    # astro preview on :3000
```

Root build: `pnpm build:sequential` (depends on `@kvads/gql` build first).

## NOTES

- `src/pwa.ts` is empty — PWA via `@vite-pwa/astro` in `astro.config.mts`
- Dockerfile pre-builds `@kvads/gql` before app build
- HTMX + hyperscript loaded in layouts for dynamic fragments
- 226 files includes generated types — real logic in `src/components/` and `src/pages/`
- Check nanostore subscriptions if a page feels slow — unwatched stores persist in memory
