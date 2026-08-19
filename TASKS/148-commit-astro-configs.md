# 148 — commit missing astro.config.mjs files

**Status:** ✅ Done (2026-08-14, commit `4f4692fbd`, PR #145)
**Branch:** `chore/148-commit-astro-configs`
**Target:** `develop`

## Что

`apps/frontend/{app,site}/astro.config.mjs` существовали в рабочей директории как **untracked файлы**, видимо со времён `5082c1df6 save: untracked WIP files` и `09689a283 stash: snapshot of master working tree — CMS refactoring`. Никогда не коммитились в основную ветку — ни на момент добавления `apps/frontend/site` (`f353aaee1 feat: add apps/frontend/site`), ни позже.

## Почему critical

Без `astro.config.mjs`:

- `apps/frontend/app` не собирается — нет `@astrojs/tailwind` (Tailwind CSS) + нет Node adapter конфигурации + нет aliases `@layouts`/`@components`/`@utils`/`@store`/`@common`/`@content` для vite resolve
- `apps/frontend/site` не собирается — нет `@astrojs/tailwind` + нет i18n (`defaultLocale: "en"`, `locales: ["en", "ru"]`) + нет content collection glob (`./src/**/*.{astro,html,svelte,vue,js,ts,jsx,tsx}`) + нет per-environment adapter switching (standalone Node для self-hosted, Netlify для production)

Это production-критичные конфиги, не boilerplate.

## Содержимое (подтверждено)

`apps/frontend/app/astro.config.mjs`:
- Tailwind integration
- Output: server (SSR)
- Adapter: `@astrojs/node` standalone
- 6 path aliases через vite resolve (build-time aliasing)
- Vite server `allowedHosts` для `app`, `website.local`, `app.website.local`, `.website.local`

`apps/frontend/site/astro.config.mjs`:
- Tailwind integration
- Output: server (SSR)
- Dual adapter: `@astrojs/node` standalone (self-hosted) OR `@astrojs/netlify/functions` `functionPerRoute: true` (production Netlify) — runtime chooses via env
- i18n: `defaultLocale: "en"`, `locales: ["en", "ru"]`
- Content collections: `./src/**/*.{astro,html,svelte,vue,js,ts,jsx,tsx}`
- Vite server `allowedHosts` для `site`, `website.local`, `.website.local`

## Verification deps

```
$ grep -E '@astrojs/(tailwind|node|netlify)' apps/frontend/{app,site}/package.json
apps/frontend/app/package.json:    "@astrojs/node": "^6.1.0",
apps/frontend/app/package.json:    "@astrojs/tailwind": "^5.1.0",
apps/frontend/site/package.json:    "@astrojs/netlify": "^3.1.1",
apps/frontend/site/package.json:    "@astrojs/node": "^7.0.0",
apps/frontend/site/package.json:    "@astrojs/tailwind": "^5.0.3",
```

Все импорты из astro.config.mjs резолвятся в package.json deps. Никаких missing deps.

## Scope

1 файл / commit (atomic). 2 файла в общей сложности. ~30 строк. 0 рисков — добавляются только source-файлы, нет изменений в существующем коде.

## Verification plan (post-merge)

- `pnpm install`
- `pnpm --filter @app/astro-app build` (или эквивалент — нужно уточнить реальный filter name)
- `pnpm --filter @app/astro-site build`
- Both должны exit 0

Никаких scoring impact (не service code, не infra — это missing source files).


## Verification (2026-08-14)

PR #145 merged → `4f4692fbd chore(frontend): #148 commit missing astro.config.mjs files`.
Both `apps/frontend/app/astro.config.mjs` и `apps/frontend/site/astro.config.mjs` теперь в tree. `pnpm install` резолвит их @astrojs/tailwind / @astrojs/node / @astrojs/netlify. e2e проходит через `kvads-local-base` image который COPY'ит всю `./apps/` директорию.

