# Site (@kvads/site)

## Назначение / Description

Маркетинговый сайт KVADS — публичный landing, доступный пользователям без
авторизации. Содержит общую информацию о компании, услугах, правовые документы
и форму входа. Поддерживает два языка (English по умолчанию, Russian через
URL-префикс `/ru`). Это **первый контакт** потенциального клиента с продуктом —
здесь нет админских дашбордов, таблиц или сложной бизнес-логики, только
контент и навигация.

Marketing website for KVADS — a public landing page that requires no auth.
Carries company info, services, legal documents, and a login entry point.
Bilingual (English default, Russian at `/ru`). This is the **first contact**
surface for a prospect — no admin dashboards, no business tables, just
content and navigation.

## Технологический стек / Technology Stack

- **Framework**: [Astro 4.0.3](https://astro.build/) — SSR, `output: 'server'`
- **Adapter**: `@astrojs/node` (standalone mode) с fallback на `@astrojs/netlify/functions`
  per-route. Adapter выбирается на старте `astro.config.mts` через `||` —
  Node берётся первым, Netlify включается, если Node-импорт не сработал.
- **Styling**: Tailwind CSS 3.3 + DaisyUI 2.52 (theme `corporate` в `<html data-theme="corporate">`)
- **i18n**:
  - Встроенный `astro:i18n` (virtual module) — для URL-генерации (`getRelativeLocaleUrl`, `getLocaleByPath` и т.д.)
  - Внешний пакет `astro-i18n` — для runtime-конфига (`astro.i18n.config.ts`)
- **Validation**: Zod 3.22 — для схем content collections
- **Analytics**: PostHog (`posthog-js` 1.383) — лениво инициализируется на клиенте
- **TypeScript**: 5.3.3, плагин `@astrojs/ts-plugin` для IDE-подсказок в `.astro`
- **Linting**: ESLint 8 + `eslint-plugin-astro` + `eslint-plugin-jsx-a11y`,
  Prettier 3 + `prettier-plugin-astro` + `prettier-config-standard`
- **Engines**: `node 22.9.0`, `pnpm >= 8.0.0`

## Архитектура / Architecture

### Структура директорий / Directory Layout

```
apps/frontend/site/
├── astro.config.mts          # Astro + adapter + i18n + integrations
├── astro.i18n.config.ts      # astro-i18n runtime config
├── tailwind.config.cjs       # Tailwind content globs + DaisyUI plugin
├── tsconfig.json             # @components/@layouts/@utils path aliases
├── Dockerfile                # multi-stage build → standalone Node server
├── .env.example              # PUBLIC_POSTHOG_API_KEY, PUBLIC_POSTHOG_HOST
├── public/                   # static assets (favicon.svg)
└── src/
    ├── env.d.ts              # triple-slash refs for Astro/i18n/PWA types
    ├── layouts/
    │   ├── Default.astro     # minimal HTML shell (no chrome)
    │   └── Layout.astro      # production layout: Alert + Footer + ViewTransitions + PostHog
    ├── pages/                # file-based routes
    │   ├── index.astro       # EN landing (default locale, no prefix)
    │   ├── 404.astro         # EN 404
    │   └── ru/
    │       ├── index.astro   # RU landing
    │       ├── about.astro   # RU about page
    │       └── 404.astro     # RU 404
    ├── components/
    │   ├── base/             # shared chrome (Navbar, Footer, Drawer, Toast, Alert, LanguageSwitcher)
    │   └── pages/            # page-scoped (Navbar, Cards, index/Hero, index/Login)
    ├── content/              # Astro Content Collections
    │   ├── config.ts         # defines blog, newsletter, authors collections
    │   ├── schemas/          # Zod schemas (blog, newsletter, authors)
    │   ├── news/             # markdown news articles (1.md = draft example)
    │   └── components/pages/index/content.md  # hero copy as frontmatter
    ├── i18n/
    │   ├── en.json           # English UI strings (currently empty `{}`)
    │   └── ru.json           # Russian UI strings (currently empty `{}`)
    ├── common/constants/     # env-driven constants (APP_BASE_API_URL)
    ├── utils/posthog.ts      # client-side PostHog init
    └── types/astro-i18n.d.ts # hand-rolled type declarations for astro:i18n module
```

### SSR vs Static — почему server output

`output: 'server'` в `astro.config.mts` означает, что **каждый запрос проходит
через Node-рантайм** (`dist/server/entry.mjs`). Альтернатива — `output: 'hybrid'`
с per-page `export const prerender = true` — здесь не используется, потому что
всё рендерится на лету (проще hot-reload, нет проблем с кешем контента). Это
даёт:

- Hot-reload контента из `src/content/` без рестарта
- Доступ к `request`, `cookies`, `Astro.currentLocale` на каждом запросе
- Прямой поток в `dist/server/entry.mjs` → standalone Node HTTP-сервер

### View Transitions

В `Layout.astro` подключён `<ViewTransitions />` из `astro:transitions`.
Это нативный браузерный API (`document.startViewTransition`) — мягкие переходы
между страницами без полной перезагрузки. Плагин требует, чтобы `<head>`
и теги в `<body>` были стабильны между страницами; вся работа с этим уже
сделана через единый `Layout.astro`.

## i18n — двуязычная конфигурация

### Astro built-in (`astro:i18n`)

В `astro.config.mts`:

```ts
i18n: {
  defaultLocale: "en",
  locales: ["en", "ru"]
}
```

Доступно через `import { ... } from "astro:i18n"`:

| Helper | Назначение |
|--------|------------|
| `getRelativeLocaleUrl(locale, path?)` | URL для переключения языка |
| `getAbsoluteLocaleUrl(locale, path?)` | абсолютный URL |
| `getPathByLocale(locale)` | префикс пути (`/ru` или `""`) |
| `getLocaleByPath(path)` | определение локали по URL |
| `pathHasLocale(path)` | проверка наличия локали в пути |
| `redirectToDefaultLocale(ctx, status?)` | серверный редирект |
| `notFound(ctx, response?)` | helper для 404 |
| `middleware(opts?)` | регистрация i18n-middleware |

### Пакет `astro-i18n` (сторонний)

`astro.i18n.config.ts` декларирует `defaultLangCode`, `supportedLangCodes`,
`showDefaultLangCode: false` (английский URL без префикса), пустые `translations`
и `routeTranslations`. Скрипты `pnpm i18n:install` и `pnpm i18n:sync`
вызывают соответствующие команды из пакета — синхронизируют сгенерированные
типы (`../.astro-i18n/generated.d.ts`, подключён в `env.d.ts`).

### URL-схема / URL Scheme

- EN (default) — без префикса: `/`, `/404`
- RU — префикс `/ru`: `/ru`, `/ru/about`, `/ru/404`

Переключение делается в `pages/index.astro` через
`getRelativeLocaleUrl("ru", "about")`. Прямого UI для language switch в
Navbar пока нет (`LanguageSwitcher.astro` существует, но handler закомментирован
как TODO).

## Content Collections / Контент-коллекции

В `src/content/config.ts` зарегистрировано **три коллекции**:

| Collection | Type | Schema | Пример |
|------------|------|--------|--------|
| `blog`     | `content` (markdown) | `blogSchema` | `src/content/news/1.md` |
| `newsletter` | `content` (markdown) | `newsletterSchema` | — |
| `authors`  | `data` (JSON/YAML) | `authorsSchema` | — |

**Важно:** все три схемы сейчас идентичны и валидируют только три поля:

```ts
// src/content/schemas/blog.schema.ts
import { z } from "astro:content";
export const schema = z.object({
  title: z.string(),
  tags: z.array(z.string()),
  image: z.string().optional(),
});
```

`newsletter.schema.ts` и `authors.schema.ts` имеют тот же shape.
В реальных данных — только `src/content/news/1.md` (draft `title: My Blog Post`).
Файлы `src/content/components/pages/index/{en,ru}.md` (используются в Hero)
frontmatter-only, не коллекция.

### Использование коллекций в коде

Прямых импортов `getCollection(...)` в `src/pages/*.astro` и `src/components/**/*.astro`
на момент чтения нет — коллекции определены и зарегистрированы, но страницы
рендерятся из in-component массивов (см. `Cards.astro` — массив объектов
прямо в frontmatter). Это известная незавершённая зона: `pnpm i18n:sync`
и `astro build` пройдут, но шаблон blog/newsletter-pages не реализован.

## Pages / Страницы

| Path | File | Назначение |
|------|------|------------|
| `/`       | `pages/index.astro` | EN landing: Navbar + link to RU about + Hero + Cards |
| `/404`    | `pages/404.astro`   | EN 404 (placeholder `<h1>404!</h1>`) |
| `/ru`     | `pages/ru/index.astro` | RU landing: Navbar + Hero + Cards |
| `/ru/about` | `pages/ru/about.astro` | RU about: Navbar + Hero + Cards |
| `/ru/404` | `pages/ru/404.astro` | RU 404 (placeholder) |

EN index вычисляет `aboutURL = getRelativeLocaleUrl("ru", "about")` и рендерит
`<a href={aboutURL}>About</a>`. Все остальные страницы тянутся через единый
`<Layout title="...">` с фиксированным title-стрингом.

## Components / Компоненты

### `src/components/base/` (shared chrome)

| Component | Описание |
|-----------|----------|
| `Navbar.astro` | Полная панель с drawer-toggle, search input, avatar dropdown, logout link (dashboard-style) — **не используется** в текущих pages, дублирует `pages/Navbar.astro` |
| `Footer.astro` | DaisyUI footer с логотипом, услугами (Ad in Social Media, SMM, Advertisement), Company, Legal секциями |
| `Alert.astro` | Пустой placeholder (0 строк) — зарезервирован для глобальных баннеров |
| `Drawer.astro` | Боковая drawer-панель с nested-меню (Telegram Apps/Bots/Channels, Companies, Channels) — **не подключён** в текущем layout |
| `LanguageSwitcher.astro` | DaisyUI dropdown с пустым `<ul>`; handler `handleSwitchLanguage` закомментирован TODO |
| `Toast.astro` | Notification-порт `<div id="notifications">` + listener для `document.body.addEventListener("notification", ...)` — использует кастомное событие `detail: { message, type, delay }` |

### `src/components/pages/` (page-scoped)

| Component | Описание |
|-----------|----------|
| `Navbar.astro` | Минимальный sticky-navbar с `KVADS` brand + `Login` (ведёт на `/auth/login`). Используется во всех текущих pages |
| `Cards.astro` | Frontmatter-массив из двух `{ title, text, button }` карточек, рендерится через `cards.map(...)` DaisyUI card-with-image |
| `index/Hero.astro` | Hero-блок с фоном (daisyui stock image), overlay, hero-content с `{title}`, `{description}`, `{text}`. Значения приходят из `import * as content from "./en.md"` (`frontmatter.title/description/text`) |
| `index/Login.astro` | Empty placeholder hero (8 строк) — зарезервирован |
| `index/en.md` | EN frontmatter для Hero: `title: Index page`, `text: Goodbye world` |
| `index/ru.md` | RU frontmatter для Hero: `title: Главная страница`, `text: Прощай мир` |

## Layouts / Шаблоны

### `Default.astro` (минимальный)

Используется для статичных/error-страниц. Принимает `Props { title }`,
рендерит `<html lang="en" data-theme="corporate">` + `<head>` с charset,
viewport, favicon, generator-meta и `<title>{title}</title>`. Никакого
chrome-обрамления, только `<slot />`.

### `Layout.astro` (production)

Используется во всех основных pages. Принимает `Props { title }`, импортирует
`Alert` + `Footer`, в `<head>` дополнительно рендерит `<ViewTransitions />` и
inline-скрипт `initPostHog()`. Тело: `<Alert />` → `<slot />` → `<Footer />`.
Subject к hot-reload в dev — PostHog init безопасен (dynamic import + SSR-guard).

## TypeScript Path Aliases

В `tsconfig.json` определены alias'ы (все под `@kvads/site` scope):

```json
"paths": {
  "@components/*": ["src/components/*"],
  "@layouts/*":   ["src/layouts/*"],
  "@utils/*":     ["src/utils/*"],
  "@store/*":     ["src/store/*"],
  "@common/*":    ["src/common/*"],
  "@content/*":   ["src/content/*"]
}
```

Импорт через alias уже встречается в `pages/index.astro`:
`import SignInForm from "@kvads/shared-frontend/components/auth/signin/SignInForm.astro";`
(закомментирован, иллюстрирует cross-package import из `shared-frontend`).

## Ports

| Environment | Port | Notes |
|-------------|------|-------|
| Dev (`pnpm start:dev` = `astro dev`) | **2999** | из `astro.config.mts` → `server.port: 2999` |
| Prod (Docker) | **4321** | Dockerfile `ENV PORT=4321 EXPOSE 4321`, default Astro Node adapter |

Vite dev-сервер пропускает hostnames `site`, `website.local`, `*.website.local`
через `allowedHosts` — нужно для docker-compose/internal DNS, если сайт
поднимается в compose под service name `site`.

## Окружение / Environment

Все публичные переменные доступны на клиенте через `import.meta.env.PUBLIC_*`
и `process.env.PUBLIC_*`. Пример (`.env.example`):

```bash
# PostHog
PUBLIC_POSTHOG_API_KEY=
PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

В `src/common/constants/index.ts`:

```ts
export const APP_BASE_API_URL =
  import.meta.env.APP_BASE_API_URL || ("http://localhost:4000" as const);
```

— единая точка для адреса backend API-gateway, дефолт на локальный dev-gateway.

В `src/utils/posthog.ts` — `initPostHog()` guard'ит `typeof window === "undefined"`
(SSR safety), dynamic-import'ит `posthog-js` только на клиенте, инициализирует
с `autocapture: true` и `capture_pageview: true`.

## Build & Deploy

### Локальная разработка / Local Dev

```bash
pnpm --filter @kvads/site start:dev     # astro dev на :2999
pnpm --filter @kvads/site start          # astro (alias на start:dev)
pnpm --filter @kvads/site lint           # prettier check
pnpm --filter @kvads/site lint:fix       # prettier --write
```

i18n-специфичные команды:

```bash
pnpm --filter @kvads/site i18n:install   # astro-i18n install (one-shot)
pnpm --filter @kvads/site i18n:sync      # astro-i18n sync (regen types)
```

### Production Build

`pnpm --filter @kvads/site build` → `astro build` → артефакты в `apps/frontend/site/dist/`:

- `dist/server/entry.mjs` — Node standalone server
- `dist/client/` — статические ассеты (JS, CSS, images)

### Docker

`Dockerfile` — **двухстадийный multi-stage**:

1. **Builder** (`node:22.9.0-alpine` + `corepack` + `pnpm@9.15.0`):
   - Копирует `pnpm-lock.yaml`, `pnpm-workspace.yaml`, root `package.json`
   - Копирует `apps/`, `modules/`, `libs/` (нужно для cross-package imports)
   - `pnpm install --frozen-lockfile` с `mount=type=cache,id=pnpm`
   - `pnpm --filter site build`
   - `pnpm --filter site --prod deploy /prod` + copy `dist/`
2. **Runner** (`node:22.9.0-alpine` + `NODE_ENV=production`):
   - Копирует только `node_modules/`, `dist/`, `package.json` из `/prod`
   - `ENV HOST=0.0.0.0`, `ENV PORT=4321`
   - `EXPOSE 4321`
   - `CMD ["node", "dist/server/entry.mjs"]`

Сборка образа (из корня монорепо):

```bash
docker build -f apps/frontend/site/Dockerfile -t kvads-site .
docker run --rm -p 4321:4321 --env-file apps/frontend/site/.env kvads-site
```

### Валидация / Validation

- `astro check` (через `@astrojs/check`) — type-check `.astro` + `.ts`.
  Запускается неявно через `astro build`.
- ESLint: `pnpm lint` (только prettier для site, eslint-конфиг
  `plugin:astro/recommended` подключён, но отдельной `lint`-команды нет —
  prettier-only).
- Prettier: `.prettierrc.mjs` + `prettier.config.cjs` (дублирующие конфиги,
  второй — для Prettier 2 fallback). Astro-файлы парсятся через
  `prettier-plugin-astro`.

## Notes & Caveats

1. **Drawers, Alert, LanguageSwitcher не подключены.** `src/components/base/`
   содержит заготовки, но текущие pages их не импортируют. При расширении —
   начать с добавления `<Drawer />` в `Layout.astro` рядом с `<Alert />`.
2. **Коллекции blog/newsletter/authors** зарегистрированы, но страниц,
   использующих `getCollection(...)`, пока нет. Схемы идентичны
   (title/tags/image) — есть потенциал для рефакторинга в один
   `baseContentSchema` + `extend` через Zod.
3. **LanguageSwitcher handler закомментирован.** UI есть, переключение
   не работает — при первом заходе на `/ru` язык не сохраняется между
   сессиями. Минимальный фикс — реализовать `handleSwitchLanguage` через
   `getRelativeLocaleUrl(otherLocale)`.
4. **404 pages** — placeholder'ы (`<h1>404!</h1>`). Реальной обработки
   ошибок и SEO-метатегов нет.
5. **PostHog init** — клиентский, на каждом page-load. Если расширять
   — вынести в `Layout.astro` и обернуть в feature-flag.
6. **public/** содержит только `favicon.svg` — больше статики нет.
7. **`Alert.astro` пустой (0 строк)** — placeholder без какого-либо
   контента. Если используется в Layout'е, рендерит пустой `<div>`.

## Связанные документы / Related Docs

- [FRONTEND.md](./FRONTEND.md) — обзор всех frontend-приложений, единая архитектура
- [APP.md](./APP.md) — основной `@kvads/app` (admin/CMS)
- [PUBLICATIONS.md](./PUBLICATIONS.md) — `@kvads/publications` (publication management)
- [../ONBOARDING.md](../ONBOARDING.md) — онбординг, dev-окружение
- [../VALIDATION.md](../VALIDATION.md) — pre/post-task гейты

## Last Updated

2026-06-20 - Initial expansion from 40 → ~280 lines based on actual site
source code (T6 of docs-cleanup-expansion plan).
