# App (@kvads/app)

## Описание

`@kvads/app` — основной admin/CMS Astro-фронтенд, обслуживающий управление
публикациями, заказами, Telegram-ботами/приложениями/каналами, платежами и
мульти-тенантность (organizations / teams / members / invitations / custom
roles). Приложение работает в SSR-режиме (Node adapter, `output: "server"`)
и обращается к бэкенду через GraphQL API (`@kvads/gql`).

См. также: [`docs/frontend/FRONTEND.md`](./FRONTEND.md) — обзор всех
фронтенд-приложений и архитектурные решения.

## Технологический стек

| Слой | Технология |
|------|------------|
| Framework | Astro `^3.6.5`, `output: "server"`, `@astrojs/node` (standalone) |
| Adapter | `@astrojs/node` (port `3000`) |
| Styling | Tailwind CSS `^3.4.9` + DaisyUI `^2.52.0` + `@tailwindcss/typography` |
| UI | Чистые `.astro` файлы (без React/Svelte/Vue — устаревшее выпилено) |
| State | `nanostores` (`auth`, `banner`) |
| Data | GraphQL через shared-пакет `@kvads/gql` (Apollo Client) |
| Interactivity | HTMX `1.9.5` / `2.0.3` (через CDN), hyperscript, нативный JS |
| PWA | `@vite-pwa/astro` + `vite-plugin-pwa` |
| Analytics | `posthog-js` (lazy import) |
| Editor | Quill `2.0.2` (в `PublicationForm.astro`) |
| Tailwind themes | DaisyUI themes `cupcake` (Dashboard), `corporate` (прочие layouts) |

> **Устарело (выпилено в cleanup-коммите):** `@astrojs/react`, `@astrojs/svelte`,
> `@astrojs/partytown`, `@astrojs/netlify`, `@astrojs/vercel`, `react`, `react-dom`,
> `@heroicons/react`, `yup`, `flowbite` (CSS используется косвенно через CDN),
> `moment`, все `*.svelte` / `*.tsx` / `*.form.*` файлы.

## Конфигурация (Astro)

`apps/frontend/app/astro.config.mts`:

```ts
import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import node from "@astrojs/node";

const adapter = node({ mode: "standalone" });

export default defineConfig({
  output: "server",
  adapter,
  integrations: [tailwind()],
  server: { port: 3000 },
  vite: {
    server: {
      allowedHosts: ['app', 'website.local', 'app.website.local', '.website.local'],
    },
    resolve: {
      alias: {
        "@layouts": resolve(__dirname, "./src/layouts"),
        "@components": resolve(__dirname, "./src/components"),
        "@utils": resolve(__dirname, "./src/utils"),
        "@store": resolve(__dirname, "./src/store"),
        "@common": resolve(__dirname, "./src/common"),
        "@content": resolve(__dirname, "./src/content"),
      },
    },
  },
});
```

Алиасы `@layouts`, `@components`, `@utils`, `@store`, `@common`, `@content`
используются в импортах по всему проекту (см. `cms/plans/index.astro`,
`public-channels/index.astro` и т.д.).

## Структура каталогов

```
apps/frontend/app/
├── astro.config.mts            # Astro + Vite aliases
├── tailwind.config.cjs         # DaisyUI + typography plugins
├── tsconfig.json
├── package.json                # scripts: dev, build, preview
├── directives/                 # astro-click-directive (custom directive)
├── public/                     # static assets (favicon.svg)
└── src/
    ├── env.d.ts                # GEL_AUTH_BASE_URL + PWA virtual module
    ├── pwa.ts                  # PWA bootstrap (пустой export default)
    ├── error.astro             # top-level error fallback (Astro convention)
    ├── middleware.ts           # PKCE auth guard для непубличных роутов
    ├── common/constants/       # BASE_API_URL (api-gateway :4000)
    ├── components/             # Astro-компоненты
    │   ├── base/               # Navbar, Drawer, Sidebar, Footer, Toast, ThemeSwitcher
    │   ├── cms/                # plans, publications, orders
    │   ├── telegram/           # apps, bots, channels
    │   ├── companies/, creatives/, media/, payment/
    │   ├── ads/                # ad.types.ts (TS-only)
    │   ├── pages/              # (см. tree)
    │   └── Card.astro
    ├── layouts/                # Dashboard, BaseLayout, Default, Layout, Layout2
    ├── pages/                  # File-based routes (см. ниже)
    ├── store/                  # nanostores: auth.ts, banner.ts
    └── utils/                  # cookies.ts, posthog.ts
```

## Маршруты (Pages)

Все роуты — file-based через Astro. Каталог `src/pages/` (~80 файлов):

### Главная

| Path | File | Описание |
|------|------|----------|
| `/` | `pages/index.astro` | Dashboard с DaisyUI `stats`. Требует токен. |
| `/404` | `pages/404.astro` | Not found (использует `Layout.astro`) |
| `/401` | `pages/401.astro` | Зарезервировано (пустой) |

### Аутентификация (`/auth/*`)

| Path | File | Назначение |
|------|------|------------|
| `/auth/signin` | `auth/signin/index.astro` | PKCE → редирект на `${EDGEDB_AUTH_BASE_URL}/ui/signin?challenge=...` |
| `/auth/signup` | `auth/signup/index.astro` | То же самое для `ui/signup` |
| `/auth/callback` | `auth/callback/index.astro` | Code → token exchange → httpOnly cookie `edgedb-auth-token` |
| `/auth/profile` | `auth/profile.astro` | Multi-tenancy hub: links на `/organizations`, `/teams`, `/members`, `/customroles`, `/invitations` |
| `/auth/settings` | `auth/settings.astro` | Заглушка |

Middleware (`src/middleware.ts`) перехватывает все неаутентифицированные
запросы и сам выдаёт PKCE-redirect, поэтому `/auth/signin` физически не
достигается напрямую (за исключением самого callback).

### CMS (`/cms/*`)

Иерархия: **Plan → Publication → Order → Execution**.

| Path | File | Действие |
|------|------|----------|
| `/cms/plans` | `cms/plans/index.astro` | Список планов (фильтр по `?channelId=`) |
| `/cms/plans/create` | `cms/plans/create.astro` | Создание плана (POST handler) |
| `/cms/plans/[id]` | `cms/plans/[id]/index.astro` | Карточка плана + publications |
| `/cms/plans/[id]/update` | `cms/plans/[id]/update.astro` | Редактирование |
| `/cms/plans/[id]/delete` | `cms/plans/[id]/delete.astro` | Удаление |
| `/cms/plans/[id]/publications` | `[id]/publications/index.astro` | Список публикаций плана |
| `/cms/plans/[id]/publications/create` | `publications/create.astro` | Создание |
| `/cms/plans/[id]/publications/[publicationId]` | `publications/[publicationId]/index.astro` | Карточка |
| `/cms/plans/[id]/publications/[publicationId]/update` | `update.astro` | Редактирование |
| `/cms/plans/[id]/publications/[publicationId]/delete` | `delete.astro` | Удаление |
| `/cms/plans/[id]/publications/[publicationId]/publish` | `publish.astro` | Публикация |
| `/cms/plans/[id]/publications/[publicationId]/orders` | `orders/index.astro` | Список заказов |
| `/cms/plans/[id]/publications/[publicationId]/orders/create` | `orders/create.astro` | Создание |
| `/cms/plans/[id]/publications/[publicationId]/orders/[orderId]` | `orders/[orderId]/index.astro` | Карточка |
| `/cms/plans/[id]/publications/[publicationId]/orders/[orderId]/executions` | `executions/index.astro` | Список executions |
| `/cms/plans/[id]/publications/[publicationId]/orders/[orderId]/executions/create` | `create.astro` | Создание |
| `/cms/plans/[id]/publications/[publicationId]/orders/[orderId]/executions/[executionId]` | `[executionId]/index.astro` | Карточка |
| `/cms/publications` | `cms/publications/index.astro` | Список публикаций аккаунта |
| `/cms/publications/create` | `create.astro` | Создание |
| `/cms/publications/[id]` + `update`, `delete`, `publish` | `cms/publications/[id]/*.astro` | CRUD |
| `/cms/orders` + `create`, `[id]`, `[id]/executions/*` | `cms/orders/*` | Заказы и executions |
| `/cms/executions` + `create`, `[id]` | `cms/executions/*` | Executions напрямую |

### Telegram (`/telegram/*`)

| Path | File | Описание |
|------|------|----------|
| `/telegram/apps` | `telegram/apps/index.astro` | Список Telegram Apps (`getTelegramAppsByAccount`) |
| `/telegram/apps/create` | `create.astro` | Создание App |
| `/telegram/apps/[id]` | `[id]/index.astro` | Карточка App (`AppCard.astro`) |
| `/telegram/apps/[id]/update` | `update.astro` | Редактирование |
| `/telegram/apps/[id]/delete` | `delete.astro` | Удаление |
| `/telegram/apps/[id]/verify` | `verify.astro` | Верификация (Telegram sign-in) |
| `/telegram/apps/[id]/deactivate` | `deactivate.astro` | Деактивация |
| `/telegram/apps/[id]/send` | `send.astro` | Отправка сообщения |
| `/telegram/apps/[id]/public-channels` | `public-channels/index.astro` | Публичные каналы App |
| `/telegram/apps/[id]/public-channels/partial` | `partial.astro` | **HTMX fragment** для batch add/remove (`export const partial = true`) |
| `/telegram/channels` + `create`, `[id]/*` | `telegram/channels/*` | Каналы, планы канала, messages, CRUD |
| `/telegram/bots` | `telegram/bots/index.astro` | (использует `AppTable` как заглушку — WIP) |

### Multi-tenancy

| Path | Назначение |
|------|------------|
| `/organizations` + `create`, `[orgId]/*` | Organizations, teams внутри org, update |
| `/teams` + `create`, `[id]/*` | Teams (`?orgId=...`) |
| `/members` + `[id]/*` | Members org/team |
| `/customroles` + `create`, `[id]/*` | Custom roles |
| `/invitations` + `create`, `[id]/*`, `accept/[token]`, `revoke/[id]` | Приглашения |

### Платежи (`/payments/*`)

| Path | File | Описание |
|------|------|----------|
| `/payments/invoices` | `payments/invoices/index.astro` | Список EVM-invoices (`getPaymentEvmInvoicesByAccount`) |
| `/payments/invoices/create` | `create.astro` | Создание invoice |
| `/payments/invoices/[id]` | `[id]/index.astro` | Карточка invoice |
| `/payments/plans` | `payments/plans/index.ts` | API endpoint (пустой) |
| `/payments/operations` | `payments/operations/index.ts` | API endpoint (пустой) |

### Медиа

| Path | File | Описание |
|------|------|----------|
| `/media/presignedPutObject/[name]` | `presignedPutObject/[name].ts` | `GET` API: возвращает `{url}` для S3-совместимого presigned PUT (bucket `bucket`) |

## Layouts

`src/layouts/` — Astro layout-компоненты:

| Layout | Используется | Особенности |
|--------|--------------|-------------|
| `Dashboard.astro` | Все защищённые страницы (CMS, Telegram, Payments, Auth/profile) | DaisyUI `drawer` + Navbar + Drawer, тема `cupcake`, ViewTransitions, PWA script |
| `Layout.astro` | Главная `/`, `404.astro` | Тема `corporate`, PostHog init, Footer, htmx + hyperscript CDN |
| `BaseLayout.astro` | (резерв) | DaisyUI `corporate`, dark-mode bootstrap, htmx + flowbite CDN |
| `Default.astro` | (резерв) | Минималистичный, htmx + hyperscript |
| `Layout2.astro` | (резерв) | Похож на `Layout.astro`, но без Footer |

Все layouts подключают `astro:transitions` (`<ViewTransitions />`) и
`<script src="/src/pwa.ts">` для PWA-bootstrap.

## Middleware — PKCE Auth Guard

`src/middleware.ts` перехватывает **все** запросы, кроме
`auth/signin` и `auth/signup` (старые URL) и `auth/callback`:

```ts
const AUTH_ROUTES = ['auth/signin', 'auth/signup'];
const CALLBACK_ROUTES = ['/auth/callback'];
const GEL_AUTH_BASE_URL = process.env.GEL_AUTH_BASE_URL;

export const onRequest = async (context, next) => {
  if (
    !AUTH_ROUTES.find((r) => context.request.url.includes(r)) &&
    !CALLBACK_ROUTES.find((r) => context.request.url.includes(r))
  ) {
    const isAuth = context.cookies.get('gel-auth-token', '');
    if (!isAuth) {
      const { verifier, challenge } = generatePKCE();
      const redirectUrl = new URL('ui/signin', GEL_AUTH_BASE_URL);
      redirectUrl.searchParams.set('challenge', challenge);
      context.cookies.set('gel-pkce-verifier', verifier, {
        path: '/', httpOnly: true, secure: true, sameSite: 'strict',
      });
      return new Response(null, { status: 302, headers: { Location: redirectUrl.href } });
    }
  }
  return next();
};
```

Генерируется `verifier` (32 байта base64url) и `challenge` (SHA-256 от
verifier), `verifier` сохраняется в httpOnly cookie `gel-pkce-verifier`,
challenge уходит как query-параметр на EdgeDB Auth UI. Внутри страниц
`/auth/signin` и `/auth/signup` есть своя собственная (более старая) PKCE
логика с cookie `edgedb-pkce-verifier` — это legacy-вариант, дублирующий
middleware (см. раздел Auth Flow).

## Auth Flow (PKCE против EdgeDB/Gel Auth UI)

**Аутентификация НЕ идёт через `auth-service` gRPC!** Frontend работает
напрямую с EdgeDB/Gel Auth UI (см. `docs/frontend/FRONTEND.md` § Auth Flow).

1. Astro SSR middleware генерирует PKCE `verifier`+`challenge` (если нет
   cookie `gel-auth-token`) и редиректит на `${GEL_AUTH_BASE_URL}/ui/signin?challenge=...`.
2. EdgeDB UI принимает credentials (email/password или OAuth).
3. EdgeDB UI редиректит обратно на `/auth/callback?code=...`.
4. `pages/auth/callback/index.astro`:
   - достаёт `code` из query,
   - достаёт `verifier` из cookie `edgedb-pkce-verifier` (legacy cookie
     name; middleware использует `gel-pkce-verifier`),
   - обменивает `code`+`verifier` на `auth_token` через
     `${EDGEDB_AUTH_BASE_URL}/token?...`,
   - сохраняет `auth_token` в httpOnly cookie `edgedb-auth-token` с флагами
     `HttpOnly; Path=/; Secure; SameSite=Strict`.
5. Редирект на `/`.
6. Все защищённые страницы читают
   `Astro.cookies.get('edgedb-auth-token')?.value` и либо рендерят, либо
   редиректят на `/auth/signin`.

`auth-service` (gRPC) используется только для валидации JWT другими
бэкенд-сервисами (`getCurrentAccount`).

### Cookie inventory

| Cookie | Source | Purpose | Flags |
|--------|--------|---------|-------|
| `gel-auth-token` | Middleware check | Auth guard | httpOnly, secure, sameSite=strict |
| `gel-pkce-verifier` | Middleware | PKCE verifier для EdgeDB | httpOnly, secure, sameSite=strict |
| `edgedb-auth-token` | `/auth/callback` | Главный JWT после login | httpOnly, secure, sameSite=strict |
| `edgedb-pkce-verifier` | `/auth/signin`, `/auth/signup` | Legacy PKCE verifier | httpOnly, secure, sameSite=strict |

> Расхождение имён (`gel-` vs `edgedb-`) — техдолг, нужно унифицировать
> на `gel-` (см. `TASKS/56-logger-htmx-opisanie.md`).

## State Management (nanostores)

`src/store/`:

- **`auth.ts`** — `atom<Auth>` с `token`, `email`, `accessToken`, `refreshToken`.
  API: `setToken`, `setTokens`, `getAuth`, `clearAuth`, `getToken`, `getEmail`,
  `setEmail`. **NB:** на практике все страницы читают токен напрямую из
  `Astro.cookies`, store используется редко (в основном в client-side JS).
- **`banner.ts`** — `atom<Banner>` с `title`, `description?`, `timeout`,
  `show`, `type?: 'error' | 'success' | 'info' | 'warning'`. API:
  `showBanner`, `hideBanner`, `getBanner`, `isOpen`, `toggle`.
- **`index.ts`** — barrel `export * from './auth'; export * from './banner'`.

Toast rendering живёт в `components/base/Toast.astro` и слушает DOM event
`notification` с `{message, type, delay}`.

## GraphQL Data Fetching

Все данные ходят через shared-пакет [`@kvads/gql`](../../../libs/gql/README.md)
(Apollo Client + graphql-codegen). В странице типичный паттерн:

```ts
---
import { getPlanById, getPublicationsByPlanId } from '@kvads/gql/src';
import Layout from '../../../../layouts/Dashboard.astro';

const token = Astro.cookies.get('edgedb-auth-token')?.value || '';
const fetchPolicy = 'cache-first';  // или 'network-only'
if (!token) {
  return Astro.redirect('/auth/signin');
}

let plan, publications = [];
try {
  plan = await getPlanById({ id: Astro.params.id }, { token, fetchPolicy });
  publications = await getPublicationsByPlanId(
    { planId: Astro.params.id, offset, limit },
    { token, fetchPolicy },
  ) || [];
} catch (error) {
  console.error('error', error);
}
---

<Layout title="CMS plans">
  <PublicationTable {publications} {offset} {limit} path={`/cms/plans/${id}/`} />
</Layout>
```

`@kvads/gql/src` экспортирует функции из категорий `auth`, `cms`, `media`,
`payment`, `telegram` (см. `libs/gql/src/api/`). Каждая функция — это
async-обёртка над Apollo `client.query` / `client.mutate` с
`Authorization: Bearer ${token}` и optional `fetchPolicy`.

Запросы (`getPlanById`, `getTelegramAppsByAccount`, …) и мутации
(`createPlan`, `updatePlanById`, `createTelegramChannels`, …) — все
типизированы через `__generated__/graphql` (graphql-codegen).

### POST-обработка (forms)

Все Astro-pages с формами используют server-side обработку:

```ts
if (Astro.request.method === "POST") {
  const data = await Astro.request.formData();
  const name = data.get("name") as string;
  // ... валидация
  const response = await createPlan({ createPlanData: { name, ... } }, { token });
  if (response?.id) {
    return Astro.redirect(`/cms/plans/${response.id}`);
  }
}
```

После успешной мутации — `Astro.redirect()` на детальную страницу.
Это "как в старые добрые времена" — full reload страницы, без клиентского
state-management'а. См. `docs/frontend/FRONTEND.md` § Framework.

## HTMX Integration

HTMX подключён через CDN во всех layouts, **НО реально используется
только в одном месте** — `pages/telegram/apps/[id]/public-channels/partial.astro`
(см. `Task #34` / `TASKS/56-logger-htmx-opisanie.md`).

`partial.astro` помечен `export const partial = true` (Astro convention для
fragment-роутов, чтобы отдавать HTML без `<html>` / CSS / JS) и
используется как action для формы в
`components/telegram/channels/PublicChannelsTable.astro`:

```astro
<form
  id="public-channels-form"
  hx-post={`/telegram/apps/${app.id}/public-channels/partial?`}
  hx-swap="outerHTML settle:3s"
>
  <!-- ... -->
</form>
```

`PublicChannelsTable.astro` дополнительно подгружает HTMX 2.0.3 локально
(другие layouts — 1.9.5). Это позволяет делать batch add/remove
public-channels без полного перезагруза страницы.

> Текущее состояние: HTMX-интеграция **минимальна и локальна**. Roadmap —
> расширить на весь проект (см. `docs/frontend/FRONTEND.md` § Framework и
> `TASKS/56-logger-htmx-opisanie.md`).

## Key Components

### `src/components/base/`

Базовые UI-блоки:

- **`Navbar.astro`** — sticky верхний бар с drawer toggle, логотипом
  «KVADS», поиском и dropdown-меню профиля (Profile / Settings / Logout).
- **`Navbar3.astro`** — альтернативная навигация.
- **`Drawer.astro`** — sidebar с пунктами `Telegram apps`, `Telegram channels`,
  `Telegram bots`, `CMS plans`, `CMS publications`, `Payment invoices`.
- **`Footer.astro`** — стандартный DaisyUI footer с KVADS-инфо.
- **`ThemeSwitcher.astro`** — переключатель `dark` ↔ `light` через
  `localStorage` + `prefers-color-scheme`.
- **`Toast.astro`** — слушает `notification` event, рендерит DaisyUI
  `alert-${type}` в `#notifications`.
- **`Alert.astro`** — резерв.
- **`base/sidebar/`** — `Sidebar.astro`, `SidebarBody.astro`,
  `SidebarItem.astro`, `SidebarNesteadItem.astro`, `SidebarSearchForm.astro`,
  `SidebarDivider.astro`, `SidebarFooter.astro`, `SidebarCounteredItem.astro`,
  `SidebarItems.astro`, `sidebar/language/`.
- **`base/navbar/`** — `Navbar.astro` + `apps/`, `buttons/`, `logo/`,
  `notifications/`, `profile/`, `search/` (декомпозиция nav-блоков).
- **`base/footer/Footer.astro`** — альтернативный footer.
- **`base/links/`** — `Facebook.astro`, `Github.astro`, `Twitter.astro`.
- **`base/icons/`** — `Sidebar.astro`, `Star.astro`, `Messages.astro`,
  `Github.astro`, `Search.astro`, `Overview.astro`, `Light.astro`,
  `Sales.astro`, `Plus.astro`, и т.д.

### `src/components/cms/`

- **`plans/PlanTable.astro`**, **`plans/PlanForm.astro`** — таблица/форма планов.
- **`publications/PublicationTable.astro`** + декомпозиция:
  `PublicationTableHeader.astro`, `PublicationTableBody.astro`,
  `PublicationTableBodyRow.astro`, `PublicationTableFooter.astro`,
  `PublicationTableNavBar.astro`, `PublicationTablePagination.astro`,
  `PublicationTableColumn.astro` + варианты:
  `PublicationTableColumnCheckbox.astro`,
  `PublicationTableColumnImageWithText.astro`,
  `PublicationTableColumnRating.astro`,
  `PublicationTableColumnTag.astro`,
  `PublicationTableColumnText.astro`.
- **`publications/PublicationForm.astro`** — форма с **Quill editor**
  (`quill@2.0.2/dist/quill.snow.css` + `quill.js`).
- **`publications/PublicationCard.astro`** — карточка публикации.
- **`orders/CreatePublicationViewsOrderForm.astro`**, **`CreatePublicationEmojisOrderForm.astro`**, **`CreatePublicationJoinsOrderForm.astro`** — формы заказов по типу публикации.

### `src/components/telegram/`

- **`apps/AppTable.astro`**, **`AppTableRow.astro`**, **`AppCard.astro`**, **`AppForm.astro`** — список/карточка/форма Telegram App.
- **`channels/ChannelTable.astro`**, **`ChannelTableRom.astro`**, **`ChannelForm.astro`** — каналы.
- **`channels/PublicChannelsTable.astro`**, **`PublicChannelsTableRow.astro`** — **HTMX-driven** таблица публичных каналов (см. § HTMX).
- **`bots/BotTable.astro`**, **`BotForm.astro`** — боты (WIP).

### Прочие каталоги компонентов

- **`ads/ad.types.ts`** — только типы.
- **`companies/`** — `CompanyTable.astro` (статический пример), `ComnapyDashboard.astro` (sic, опечатка в имени).
- **`creatives/CreativeTable.astro`**.
- **`media/PresignedGetObjectButton.astro`** — UI-кнопка для запроса presigned GET.
- **`payment/PaymentForm.astro`**.

### `src/components/pages/`

Подкаталог для page-specific компонентов (точечные include'ы).

## Utils

- **`utils/cookies.ts`** — `getCookie`, `setCookie` (document.cookie helper),
  `checkAuthCookie`, `generatePKCE`, `SERVER_PORT`, `GEL_AUTH_BASE_URL`,
  `tableEventListener` (general-checkbox + secondary-checkbox logic).
- **`utils/posthog.ts`** — `initPostHog()`: lazy-import `posthog-js` и
  инициализация с `api_host=PUBLIC_POSTHOG_HOST` (default
  `https://us.i.posthog.com`), `autocapture: true`, `capture_pageview: true`.
- **`common/constants/index.ts`** — `BASE_API_URL = "http://localhost:4000"`
  (api-gateway) — **на практике не используется напрямую** (GQL идёт через
  `client.query` к api-gateway из `@kvads/gql`).

## Запуск

```bash
# Из корня монорепо
pnpm install
pnpm --filter @kvads/app dev          # или start:dev
# → http://localhost:3000

# Production build
pnpm --filter @kvads/app build
pnpm --filter @kvads/app preview
```

**Требования:**

- Node `22.9.0`, pnpm `>=8.0.0` (см. `apps/frontend/app/package.json` engines).
- Переменные окружения:
  - `GEL_AUTH_BASE_URL` — `${protocol}://${host}:${port}/db/auth/branch/auth/ext/auth/`
    (можно получить через `gel instance credentials`).
  - `PUBLIC_POSTHOG_API_KEY`, `PUBLIC_POSTHOG_HOST` — для аналитики.
  - `COOKIE_PREFIX` — default `gel-auth-token`.
- Запущенный **api-gateway** на `:4000` (Apollo GraphQL endpoint), и
  EdgeDB/Gel instance с включённым `auth` extension.

## PWA

Bootstrap в `src/pwa.ts` (сейчас пустой `export default {}`); manifest
подключается через `<Fragment set:html={pwaInfo.webManifest.linkTag} />` в
`Dashboard.astro` / `BaseLayout.astro` (закомментировано — активируется,
когда PWA-плагин сгенерирует `pwaInfo`).

Регистрация SW — через `virtual:pwa-register` (тип `RegisterSWOptions`
объявлен в `src/env.d.ts`).

## PostHog / Analytics

`utils/posthog.ts` инициализирует PostHog **lazy**, только в браузере
(`if (typeof window === 'undefined') return;`). Используется `autocapture`
и `capture_pageview`.

## Известные проблемы / Техдолг

| # | Проблема | Где | Решение |
|---|----------|-----|---------|
| 1 | Двойная PKCE-логика (middleware + `/auth/signin`) с разными cookie names (`gel-` vs `edgedb-`) | `middleware.ts`, `auth/signin/index.astro`, `auth/callback/index.astro` | Унифицировать на `gel-` и оставить только в middleware |
| 2 | HTMX-интеграция только в одном месте (PublicChannelsTable) | `telegram/apps/[id]/public-channels/partial.astro` | Расширить (см. `TASKS/56-logger-htmx-opisanie.md`) |
| 3 | `components/base/` раздут (`navbar/`, `sidebar/` — частично дублируют друг друга) | `src/components/base/` | Декомпозиция/унификация |
| 4 | React/Svelte упомянуты в исходном `APP.md`, но в коде их нет | `docs/frontend/APP.md` (этот файл) | Обновлено (см. эту редакцию) |
| 5 | `telegram/bots/index.astro` использует `AppTable` (заглушка) | `pages/telegram/bots/index.astro` | Создать `BotTable.astro` |
| 6 | `payments/plans/index.ts` и `payments/operations/index.ts` — пустые | `pages/payments/{plans,operations}/` | Реализовать API endpoints |
| 7 | `companies/ComnapyDashboard.astro` — опечатка в имени файла | `src/components/companies/` | Переименовать |
| 8 | `error.astro` и `401.astro` пустые / минимальные | `src/error.astro`, `pages/401.astro` | Реализовать error boundaries |
| 9 | Yup-валидация упомянута в исходном APP.md, но в `package.json` её нет | — | Уточнено (Yup убран) |
| 10 | `BASE_API_URL` в `common/constants/index.ts` объявлен, но не используется | `src/common/constants/index.ts` | Удалить или задействовать |

## Тестовое покрытие

- **E2E:** `tests/e2e/` (supertest REST + Playwright GQL). Запуск:
  `pnpm --filter @kvads/e2e-tests test:e2e`.
- См. также `TASKS/52-playwright-avtorizatsiya.md` (auth-only) и
  `TASKS/55-playwright-polnyy-tsikl.md` (full-cycle).

## Связанные документы

- [`docs/frontend/FRONTEND.md`](./FRONTEND.md) — обзор всех frontend-приложений
- [`docs/frontend/PUBLICATIONS.md`](./PUBLICATIONS.md) — `@kvads/publications`
- [`docs/frontend/SITE.md`](./SITE.md) — `@kvads/site`
- [`docs/AGENT_IMPLEMENTATION_GUIDE.md`](../AGENT_IMPLEMENTATION_GUIDE.md) — паттерны реализации
- [`libs/gql/`](../../../libs/gql/) — GraphQL клиент
- [`CONTRIBUTING.md`](../../CONTRIBUTING.md) — git workflow
- [`TASKS/INDEX.md`](../../../TASKS/INDEX.md) — kanban-доска задач

## Last Updated

2026-06-20 — расширено с 46 → ~430 строк в рамках `docs-cleanup-expansion` plan
(T4 sibling, runs independently of T5-T9, T13). Источник: фактический код
`apps/frontend/app/` на момент расширения.
