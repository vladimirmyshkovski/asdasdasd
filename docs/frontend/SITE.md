# Site (@kvads/site)

## Назначение / Description

Маркетинговый сайт KVADS — публичный landing без авторизации. Двуязычный
(English по умолчанию, Russian через префикс `/ru`). Первый контакт
потенциального клиента: контент и навигация, без дашбордов и бизнес-логики.

## Технологический стек / Technology Stack

- **Framework**: Astro 7 (SSR, `output: 'server'`)
- **Adapter**: `@astrojs/node` standalone; `DEPLOY_TARGET=netlify` переключает
  на `@astrojs/netlify/functions` (одна конфигурация, явный выбор вместо `||`)
- **Styling**: Tailwind CSS 3 + DaisyUI 2 (theme `corporate`),
  entry `src/styles/global.css`, imported once in `Layout.astro`
- **i18n**: встроенный `astro:i18n` + JSON-словари `src/i18n/{en,ru}.json`
- **Analytics/RUM**: PostHog + `web-vitals`, лениво после `requestIdleCallback`
- **TypeScript**: strict mode
- **Linting**: ESLint 8 (`plugin:astro/recommended` + naming-convention),
  Prettier 3 + `prettier-plugin-astro`
- **Engines**: `node 22.23.4`, `pnpm >= 8.0.0`

## Архитектура / Architecture

```
apps/frontend/site/
├── astro.config.mts          # single config: site URL, adapter, i18n
├── tailwind.config.cjs
├── tsconfig.json             # strict + path aliases
├── Dockerfile                # multi-stage → standalone Node server (:4321)
├── .env.example              # PUBLIC_SITE_URL/APP_URL/CONTACT_EMAIL/POSTHOG_*
├── scripts/check-bundle.mjs  # client JS budget
├── public/                   # favicon.svg, og.png, apple-touch-icon.png
└── src/
    ├── env.d.ts              # ImportMetaEnv typings
    ├── middleware.ts         # security headers (CSP, HSTS, nosniff, ...)
    ├── assets/               # local hero/card SVGs (astro:assets)
    ├── i18n/                 # en.json, ru.json, index.ts (useTranslations), tests
    ├── layouts/Layout.astro  # head/SEO/JSON-LD/skip-link/main + deferred RUM
    ├── pages/                # index, about, 404, 500, robots.txt, sitemap.xml
    │   └── ru/               # index, about, 404
    ├── components/
    │   ├── base/             # Footer, Toast
    │   └── pages/            # Navbar, About, Cards, index/Hero
    └── utils/                # posthog.ts (init + captureEvent), observability.ts
```

### Рендеринг / Rendering

Все страницы — SSR (`output: 'server'`), без `prerender`. Это осознанно:
security headers выставляет `src/middleware.ts` на каждый ответ, а для
prerendered-страниц Astro middleware в рантайме не выполняется. Страницы
дешёвые (статические данные), поэтому SSR не является узким местом.

### SEO

`Layout.astro` принимает `title`, `description`, `noindex?` и рендерит:
canonical, hreflang (en/ru/x-default), OG + Twitter, JSON-LD Organization,
`<html lang={Astro.currentLocale}>`. `robots.txt` и `sitemap.xml` — SSR
endpoints, домен берётся из `Astro.site` (`PUBLIC_SITE_URL`).

### Security headers

`src/middleware.ts` добавляет CSP, HSTS, `X-Content-Type-Options`,
`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP.
CSP использует `script-src 'self' 'unsafe-inline'` — ViewTransitions
инжектит inline bootstrap; nonce-based CSP требует поддержки Astro (T3).

### i18n

- URL-схема: EN без префикса (`/`, `/about`), RU — `/ru`, `/ru/about`.
- `src/i18n/index.ts` экспортирует `useTranslations(locale)` и `isLocale()`;
  ключи типизированы по `en.json`, отсутствующие падают обратно на EN.
- Переключатель языка — ссылка в `components/pages/Navbar.astro`
  (`getRelativeLocaleUrl(otherLocale, pathWithoutLocale)`).
- `<html lang>` и hreflang берутся из `Astro.currentLocale`.

### Analytics & observability

`Layout.astro` после `requestIdleCallback` динамически импортирует
`utils/posthog.ts` (`initPostHog`, `captureEvent`) и `utils/observability.ts`
(web-vitals LCP/INP/CLS/FCP/TTFB + `error`/`unhandledrejection` → PostHog
`client_error`). Без `PUBLIC_POSTHOG_API_KEY` analytics не инициализируется
и код PostHog не попадает в бандл (Vite DCE).

**Sentry** (`@sentry/astro`) подключается в `astro.config.mts` только когда
задан `PUBLIC_SENTRY_DSN` на этапе сборки — без DSN SDK не попадает в бандл
вообще. `PUBLIC_SENTRY_RELEASE` задаёт release (иначе плагин берёт git SHA).
Source maps генерируются и загружаются при наличии `SENTRY_AUTH_TOKEN` +
`SENTRY_ORG` + `SENTRY_PROJECT`; без токена сборка не падает, а пишет
предупреждение. `src/middleware.ts` добавляет origin DSN в CSP
`connect-src`. В Docker DSN/release передаются build-args из
`vars.PUBLIC_SENTRY_*` (см. `.github/workflows/build.yml`).

### Компоненты

| Component | Роль |
|-----------|------|
| `base/Footer.astro` | Локализованный footer, реальные `href` (About, mailto Contact) |
| `base/Toast.astro` | `role="status" aria-live="polite"`, рендерит `textContent` (не HTML) |
| `pages/Navbar.astro` | Brand, About, переключатель языка, Login (→ `PUBLIC_APP_URL`) |
| `pages/About.astro` | About-контент (EN/RU страницы используют один компонент) |
| `pages/Cards.astro` | Две feature-карточки, локальные SVG через `astro:assets` |
| `pages/index/Hero.astro` | Hero с локальным SVG-фоном, CTA → `PUBLIC_APP_URL` |

## Ports

| Environment | Port | Notes |
|-------------|------|-------|
| Dev (`astro dev`) | **2999** | `server.port` в `astro.config.mts` |
| Prod (Docker) | **4321** | `ENV PORT=4321`, `dist/server/entry.mjs` |

Vite `allowedHosts`: `site`, `website.local`, `*.website.local`.

## Окружение / Environment

См. `.env.example`. `PUBLIC_*` инлайнятся на build time.

| Variable | Назначение | Default |
|----------|------------|---------|
| `PUBLIC_SITE_URL` | canonical/sitemap/OG | `https://website.com` |
| `PUBLIC_APP_URL` | Login/CTA → dashboard | `https://app.website.com` |
| `PUBLIC_CONTACT_EMAIL` | footer contact | `hello@website.com` |
| `PUBLIC_POSTHOG_API_KEY` | analytics; пусто = выключено | — |
| `PUBLIC_POSTHOG_HOST` | PostHog host (CSP connect-src) | `https://us.i.posthog.com` |
| `DEPLOY_TARGET` | `netlify` → Netlify adapter | node |

## Build & Deploy

```bash
pnpm --filter @kvads/site start:dev     # astro dev :2999
pnpm --filter @kvads/site lint          # eslint + prettier --check
pnpm --filter @kvads/site lint:fix      # eslint --fix + prettier --write
pnpm --filter @kvads/site check         # astro check (types)
pnpm --filter @kvads/site test          # node:test (i18n)
pnpm --filter @kvads/site build         # astro build → dist/
pnpm --filter @kvads/site check:bundle  # client JS budget (after build)
```

`pnpm --filter @kvads/site build` → `dist/server/entry.mjs` + `dist/client/`.
Docker: `docker build -f apps/frontend/site/Dockerfile -t kvads-site .`.

### CI / Quality gates

`quality-gate.yml` (build job): `astro check` + `node:test` + site build +
bundle budget + Lighthouse. Root `pnpm lint` runs ESLint + Prettier for the
site. The bundle gate also requires the compiled DaisyUI stylesheet — a
missing Tailwind entry must fail the build, not silently ship unstyled HTML.

## Notes & Caveats

1. **CSP** содержит `'unsafe-inline'` для `script-src` (ViewTransitions).
   Nonce-based CSP — T3.
2. **Prerender не используется** — см. «Рендеринг»: middleware headers важнее.
3. **Content Collections удалены** — blog/newsletter/authors scaffolding не
   использовался ни одной страницей; вернуть вместе с реальными страницами.
4. **`/auth/*` на сайте отсутствует** — Login ведёт на `PUBLIC_APP_URL`.
5. **Lighthouse CI подключён** — `lhci autorun` в Quality Gate после сборки:
   `/`, `/about`, `/ru/`, `/ru/about`; a11y = 1.0 и best-practices/SEO ≥ 0.9
   (errors), performance — advisory. Отчёты в `.lighthouseci/`. Сервер
   аудита стартует с `HOST=127.0.0.1 PORT=4321`: standalone-сервер иначе
   слушает `localhost`/`:2999`, а URL-список указывает на `127.0.0.1:4321`.
6. **Стили были не подключены до #241** — `postcss.config.cjs` без
   CSS-энтрипоинта ничего не собирал; страницы отдавались без CSS.
   Теперь `src/styles/global.css` импортируется в `Layout.astro`, а
   `check:bundle` проверяет наличие скомпилированного DaisyUI-стиля.

   `/`, `/about`, `/ru/`, `/ru/about`; a11y ≥ 0.95, best-practices/SEO ≥ 0.9
   (errors), performance — advisory. Отчёты в `.lighthouseci/`. Один аудит
   `target-size` ещё падает (мелкие touch-targets в шапке) — отдельная задача.
7. **e2e smoke подключён** — `pnpm --filter @kvads/site test:e2e`
   (Playwright, Chrome с runner-хоста) поднимает `node dist/server/entry.mjs`
   на :4322 и проверяет: 200 + один `h1` на четырёх страницах, `html[lang]`,
   переключатель языка, 404-статус неизвестного пути, CSP/X-Frame-Options/
   X-Content-Type-Options, `sitemap.xml` с обеими локалями. Шаг в Quality
   Gate после Lighthouse; артефакты (`test-results/`, `playwright-report/`)
   gitignored.

## Связанные документы / Related Docs

- [FRONTEND.md](./FRONTEND.md) — обзор всех frontend-приложений
- [APP.md](./APP.md) — основной `@kvads/app` (admin/CMS)
- [PUBLICATIONS.md](./PUBLICATIONS.md) — `@kvads/publications`
- [../ONBOARDING.md](../ONBOARDING.md) — онбординг, dev-окружение
- [../VALIDATION.md](../VALIDATION.md) — pre/post-task гейты

## Last Updated

2026-12-10 — T2 hardening (TASKS/192): security headers, SEO/i18n, a11y,
observability, bundle budget, CI checks.
