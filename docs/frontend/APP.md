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
| Interactivity | HTMX `1.9.5` (CDN, `defer`), нативный JS |
| PWA | `@vite-pwa/astro` + `vite-plugin-pwa` |
| Analytics | `posthog-js` (lazy import) |
| Error tracking | `@sentry/astro` (build-time env-gated, source maps) |
| Editor | Quill `2.0.2` (в `PublicationForm.astro`) |
| Tailwind themes | DaisyUI themes `cupcake` (Dashboard), `corporate` (прочие layouts) |

> **Устарело (выпилено в cleanup-коммите):** `@astrojs/react`, `@astrojs/svelte`,
> `@astrojs/partytown`, `@astrojs/netlify`, `@astrojs/vercel`, `react`, `react-dom`,
> `@heroicons/react`, `yup`, `flowbite` (CSS используется косвенно через CDN),
> `moment`, все `*.svelte` / `*.tsx` / `*.form.*` файлы.

## Конфигурация (Astro)

`apps/frontend/app/astro.config.mjs`:

```js
export default defineConfig({
  // canonical URLs / absolute redirects; override per deployment
  site: process.env.PUBLIC_SITE_URL ?? "http://localhost:3000",
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [tailwind()],
  server: { port: 3000 },
  vite: {
    optimizeDeps: { exclude: ["@kvads/gql"] },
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
используются в импортах по всему проекту. `experimental`-флаги не включены:
view transitions стабильны в Astro 3, actions/i18n приложению не нужны.

### Sentry (error tracking)

`@sentry/astro` подключён в `astro.config.mts` условно: только при заданном
на сборке `PUBLIC_SENTRY_DSN`. Без DSN SDK не попадает в бандл (проверяется
`check:bundle` и e2e). `PUBLIC_SENTRY_RELEASE` — release, иначе git SHA;
source maps грузятся при `SENTRY_AUTH_TOKEN`/`SENTRY_ORG`/`SENTRY_PROJECT`,
без токена сборка продолжается с предупреждением. CSP приложения уже
разрешает `connect-src https:`, отдельная правка не нужна. Docker-образы
принимают `PUBLIC_SENTRY_DSN`/`PUBLIC_SENTRY_RELEASE` как build-args
(`build.yml` → `vars.PUBLIC_SENTRY_*`).

## Структура каталогов

```
apps/frontend/app/
├── astro.config.mjs            # Astro + Vite aliases
├── tailwind.config.cjs         # DaisyUI + typography plugins
├── tsconfig.json
├── package.json                # scripts: dev, build, lint, test, check:bundle
├── directives/                 # astro-click-directive (custom directive)
├── public/                     # favicon.svg, apple-touch-icon.png
└── src/
    ├── env.d.ts                # типы import.meta.env
    ├── middleware.ts           # PKCE auth guard для непубличных роутов
    ├── common/constants/       # BASE_API_URL (api-gateway :4000)
    ├── components/             # Astro-компоненты
    │   ├── base/               # Navbar, Drawer, Sidebar, Footer, ThemeSwitcher
    │   ├── cms/                # plans, publications, orders
    │   ├── telegram/           # apps, bots, channels
    │   ├── companies/, creatives/, media/, payment/
    │   ├── ads/                # ad.types.ts (TS-only)
    │   ├── pages/              # (см. tree)
    │   └── Card.astro
    ├── layouts/                # Dashboard, Layout
    ├── pages/                  # File-based routes (см. ниже)
    ├── store/                  # nanostores: auth.ts, banner.ts
    └── utils/                  # cookies, posthog, observability, sanitize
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

Иерархия данных: **Plan → Publication → Order → Execution**, но URL плоские:
список публикаций один (`/cms/publications?channel=&plan=`), заказы и
executions живут под публикацией.

| Path | File | Действие |
|------|------|----------|
| `/cms/plans` + `/partial` | `cms/plans/index.astro`, `partial.astro` | Один список, фильтр `?channel=`; partial — HTMX-фрагмент `#main-content` |
| `/cms/plans/create?channel=<id>` | `cms/plans/create.astro` | Создание плана |
| `/cms/plans/[id]` | `cms/plans/[id]/index.astro` | Карточка плана + publications |
| `/cms/plans/[id]/update` | `cms/plans/[id]/update.astro` | Редактирование |
| `/cms/plans/[id]/delete` | `cms/plans/[id]/delete.astro` | Удаление |
| `/cms/publications` + `/partial` | `cms/publications/index.astro`, `partial.astro` | Один список, фильтры `?channel=&plan=`; partial — HTMX-фрагмент `#main-content` |
| `/cms/publications/create?plan=<id>` | `create.astro` | Создание |
| `/cms/publications/[id]` + `update`, `delete`, `publish` | `cms/publications/[id]/*.astro` | CRUD |
| `/cms/orders?publication=<id>` + `/partial` | `cms/orders/index.astro`, `partial.astro` | Один список на публикацию, фильтр `?publication=`; partial — HTMX-фрагмент `#main-content` |
| `/cms/orders/create?publication=<id>` | `cms/orders/create.astro` | Emoji-заказ: валюта, сумма, count, emoji, даты |
| `/cms/orders/[id]` | `cms/orders/[id]/index.astro` | Карточка заказа; тип из `kind` (Emojis / Joins / Views), статус, даты; Update/Cancel для нетерминальных |
| `/cms/orders/[id]/update` | `cms/orders/[id]/update.astro` | Правка startDate/endDate; пустое поле сохраняет значение |
| `/cms/orders/[id]/cancel` | `cms/orders/[id]/cancel.astro` | Отмена заказа; pending executions отменяются в той же транзакции |
| `/cms/executions?order=<id>` + `/partial` | `cms/executions/index.astro`, `partial.astro` | Executions заказа; создать — кнопкой в списке |
| `/cms/executions/[id]` | `cms/executions/[id]/index.astro` | Карточка execution; статус, даты, actor; Update/Cancel для нетерминальных |
| `/cms/executions/[id]/update` | `cms/executions/[id]/update.astro` | Правка actor (Telegram app) и startDate/endDate |
| `/cms/executions/[id]/cancel` | `cms/executions/[id]/cancel.astro` | Отмена execution (не для Completed) |

### Telegram (`/telegram/*`)

| Path | File | Описание |
|------|------|----------|
| `/telegram/apps` | `telegram/apps/index.astro` | Список Telegram Apps (`getTelegramAppsByAccount`) |
| `/telegram/apps/create` | `create.astro` | Создание App |
| `/telegram/apps/[id]` | `[id]/index.astro` | Карточка App (`AppCard.astro`), кнопка Update |
| `/telegram/apps/[id]/update` | `[id]/update.astro` | Правка phone / apiId / apiHash / 2FA password; смена credentials сбрасывает сессию и деактивирует App (нужна повторная верификация) |
| `/telegram/apps/[id]/update` | `update.astro` | Редактирование |
| `/telegram/apps/[id]/delete` | `delete.astro` | Удаление |
| `/telegram/apps/[id]/verify` | `verify.astro` | Верификация (Telegram sign-in) |
| `/telegram/apps/[id]/deactivate` | `deactivate.astro` | Деактивация |
| `/telegram/apps/[id]/send` | `send.astro` | Отправка сообщения |
| `/telegram/apps/[id]/public-channels` | `public-channels/index.astro` | Публичные каналы App |
| `/telegram/apps/[id]/public-channels/partial` | `partial.astro` | **HTMX fragment** для batch add/remove; отдаёт HTML без layout |
| `/telegram/channels` | `channels/index.astro` | Список каналов аккаунта (`getTelegramChannelsByAccount`) |
| `/telegram/channels/create` | `channels/create.astro` | Новый канал в Telegram (App + username + title + about) |
| `/telegram/channels/[id]` | `[id]/index.astro` | Карточка канала, история сообщений |
| `/telegram/channels/[id]/update` | `[id]/update.astro` | Правка username в БД |
| `/telegram/channels/[id]/delete` | `[id]/delete.astro` | Мягкое удаление записи |
| `/telegram/channels/[id]/messages` | `[id]/messages/index.astro` | История сообщений |

CRUD канала:

- `create` создаёт **новый** канал в Telegram через сессию выбранного App;
  `title`/`about` обязательны — Telegram не принимает пустой заголовок
  (до #246 gateway всегда отправлял `''`).
- `[id]/update` меняет строку в БД (`username`) и флаг `autoImportEnabled`
  (его карточка канала показывает как Auto-import On/Off). App и
  `accessHash`/`channelId` фиксированы: `accessHash` принадлежит сессии
  конкретного App, поэтому перенос канала на другой App ломает все
  последующие вызовы Telegram.
- `[id]/delete` — soft delete записи, канал в Telegram остаётся.
- Валидация полей — `src/utils/channel-form.ts` (`validateCreate`,
  `validateUpdate`), покрыта `channel-form.test.ts`.
- Планы канала — `/cms/plans?channel=<id>` (вложенная страница удалена).

### Telegram bots (`/telegram/bots`)

| Path | File | Описание |
|------|------|----------|
| `/telegram/bots` + `/partial` | `telegram/bots/index.astro` | Боты организации из сессии, `?org=` выбирает другую |
| `/telegram/bots/create` | `create.astro` | Создание бота (`name` + `token` из BotFather) |
| `/telegram/bots/[id]` | `[id]/index.astro` | Карточка бота; токен write-only и не возвращается |
| `/telegram/bots/[id]/update` | `[id]/update.astro` | Правка имени; пустой токен оставляет прежний |
| `/telegram/bots/[id]/delete` | `[id]/delete.astro` | Мягкое удаление записи (`isDeleted`) |

- GraphQL: `getTelegramBotsByAccount(organizationId)`, `getTelegramBotById`,
  `createTelegramBot`, `updateTelegramBot`, `deleteTelegramBot`; права
  `TelegramBotCreate/Read/Update/Delete` (Admin — все, Manager — Read).
- Кнопки Create/Edit/Delete скрываются по правам из `getCurrentAccount`
  (`memberships[].permissions`, `Owner` — все права) через
  `src/utils/permissions.ts`; прямой заход на `create`/`update`/`delete`
  без права редиректит.
- Валидация — `src/utils/bot-form.ts`, покрыта `bot-form.test.ts`.

### Permissions-aware UI

CRUD-кнопки скрываются по правам членства выбранной организации из
`getCurrentAccount` (`memberships[].permissions`; `Owner` — все права).
`hasPermission` и `permissionsForOrganization` живут в
`src/utils/permissions.ts`, `loadPermissions(token, organizationId?)` — в
`src/server/access.ts`; без `organizationId` берётся первая организация
(как fallback gateway). Прямой заход на форму без права редиректит на
карточку или список; backend 403 остаётся основной защитой.

| Раздел | Права |
|--------|-------|
| CMS (`/cms/*`) | `CmsPostCreate`, `CmsPostUpdate`, `CmsPostDelete`, `CmsPostPublish`; Update/Cancel заказа и execution — `CmsPostUpdate` |
| Telegram apps/channels | `TelegramAppCreate/Update/Delete`, `TelegramChannelCreate/Update/Delete` (включая public-channels add/remove) |
| Multi-tenancy | `OrgUpdate` (organizations), `OrgChangeRoles` (teams, смена роли, custom roles), `OrgRemoveMember` (удаление member), `OrgInvite` (invitations) |
| API keys | `ApiKeyManage` |

### Multi-tenancy

| Path | Назначение |
|------|------------|
| `/organizations` + `create`, `[orgId]/*` | Organizations, update, delete |
| `/teams` + `/partial`, `create` | Один список, фильтр `?org=`; org по умолчанию — первая из сессии; частичный роут — HTMX-фрагмент `#main-content` |
| `/teams/[id]` + `update`, `delete` | Карточка команды и CRUD |
| `/members` + `/partial` | Members сессии, фильтр `?org=`; роль меняется формой, удаление — форма в строке |
| `/members/[id]` + `update`, `delete` | Карточка, смена роли, удаление |
| `/customroles` + `/partial`, `create` | Custom roles сессии, фильтр `?org=` |
| `/customroles/[id]` + `update`, `delete` | Карточка, права, правка, удаление |
| `/invitations` + `/partial`, `create` | **Пендинг**-приглашения (list по умолчанию `accepted=false`) |
| `/invitations/[id]` + `revoke` | Карточка со ссылкой-инвайтом, отзыв |
| `/invitations/accept/[token]` | Публичная страница принятия приглашения |

- Мутации тенасити идут через `/<route>/partial` (`hx-post`), как в CMS:
  список и форма живут в `components/{members,customroles,invitations}/`,
  логика — в `server/{members,roles,invitations}.ts`.
- Приглашение нельзя «принять» из админки: `acceptInvitation` берёт
  аккаунт из сессии, поэтому в карточке только ссылка для приглашённого.
- Валидация — `utils/{member,role,invitation}-form.ts`, покрыта тестами.

### Платежи (`/payments/*`)

| Path | File | Описание |
|------|------|----------|
| `/payments/invoices` | `payments/invoices/index.astro` | Список EVM-invoices: сумма, валюта, chain, период (`getPaymentEvmInvoicesByAccount`) |
| `/payments/invoices/create` | `create.astro` | Создание invoice; `utils/invoice-form.ts` не пускает `0`, дроби и пустую валюту |
| `/payments/invoices/[id]` | `[id]/index.astro` | Карточка invoice; read-only — в payment-service нет update/delete |
| `/api-keys` + `/partial`, `create` | `api-keys/*.astro` | Ключи сессионной организации: список, создание (плейнтекст показывается один раз), отзыв |
| `/api-keys/[id]/revoke` | `[id]/revoke.astro` | No-JS подтверждение отзыва |

API-ключи и инвойсы не входят в CMS-флоу: у них нет фрагментных форм в
смысле decision F, кроме `api-keys/partial` (создание и отзыв). Логика —
`server/api-keys.ts`, `server/invoices.ts`; валидация —
`utils/api-key-form.ts`, `utils/invoice-form.ts`.

### Медиа

| Path | File | Описание |
|------|------|----------|
| `/media/presignedPutObject/[name]` | `presignedPutObject/[name].ts` | `GET` API: возвращает `{url}` для S3-совместимого presigned PUT (bucket `bucket`) |

## Layouts

`src/layouts/` — два layout-компонента:

| Layout | Используется | Особенности |
|--------|--------------|-------------|
| `Dashboard.astro` | Все защищённые страницы (CMS, Telegram, Payments, Auth/profile) | DaisyUI `drawer` + Navbar + Drawer, тема `cupcake`, ViewTransitions, skip-link, `<main>`, sr-only `<h1>`, reduced-motion |
| `Layout.astro` | Главная `/`, `404`, `500`, onboarding | Тема `corporate`, Footer, htmx CDN (`defer`), skip-link, `<main>`, sr-only `<h1>`, reduced-motion |

Оба layout'а подключают `astro:transitions` (`<ViewTransitions />`) и
`noindex, nofollow` (приложение приватное). Analytics/RUM грузятся после
`requestIdleCallback` через dynamic `import()`.

## Middleware — PKCE Auth Guard

`src/middleware.ts` перехватывает все запросы, кроме:

- `/auth/signin`, `/auth/signup`, `/auth/callback` (сам auth-flow),
- `/robots.txt`, `/favicon.svg`, `/apple-touch-icon.png`, `/_astro/*`
  (статика нужна для рендера sign-in без сессии).

```ts
const AUTH_PATHS = ["/auth/signin", "/auth/signup", "/auth/callback"];
const PUBLIC_PATHS = ["/robots.txt", "/favicon.svg", "/apple-touch-icon.png"];
const PUBLIC_PREFIXES = ["/_astro/"];
const LAST_SEEN_COOKIE = "kvads-last-seen";
const SESSION_IDLE_MS = 30 * 60 * 1000;
const SESSION_MAX_AGE_S = 8 * 60 * 60;
```

Логика:

1. Нет `edgedb-auth-token` **или** `kvads-last-seen` старше 30 минут →
   cookie сессии и last-seen удаляются, генерируется PKCE `verifier` +
   `challenge`, `verifier` кладётся в httpOnly cookie
   `edgedb-pkce-verifier` (10 минут), редирект на
   `${GEL_AUTH_BASE_URL}/ui/signin?challenge=...`.
2. Иначе `kvads-last-seen` обновляется (idle timeout), запрос идёт дальше.
3. Все ответы получают security-заголовки: CSP, HSTS, nosniff,
   `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP,
   `X-Robots-Tag: noindex`.

Абсолютный таймаут сессии — 8 часов (`maxAge` auth-cookie и last-seen),
idle — 30 минут. CSRF закрыт `SameSite=Strict`.

## Auth Flow (PKCE против EdgeDB/Gel Auth UI)

**Аутентификация НЕ идёт через `auth-service` gRPC!** Frontend работает
напрямую с EdgeDB/Gel Auth UI (см. `docs/frontend/FRONTEND.md` § Auth Flow).

1. Astro SSR middleware генерирует PKCE `verifier`+`challenge` (если нет
   cookie `edgedb-auth-token`) и редиректит на `${GEL_AUTH_BASE_URL}/ui/signin?challenge=...`.
2. EdgeDB UI принимает credentials (email/password или OAuth).
3. EdgeDB UI редиректит обратно на `/auth/callback?code=...`.
4. `pages/auth/callback/index.astro`:
   - достаёт `code` из query,
   - достаёт `verifier` из cookie `edgedb-pkce-verifier`,
   - обменивает `code`+`verifier` на `auth_token` через
     `${GEL_AUTH_BASE_URL}/token?...`,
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
| `edgedb-auth-token` | `/auth/callback` | Главный токен после login | httpOnly, secure, sameSite=strict, maxAge 8h |
| `edgedb-pkce-verifier` | middleware, `/auth/signin`, `/auth/signup` | PKCE verifier для EdgeDB | httpOnly, secure, sameSite=strict, maxAge 10m |
| `kvads-last-seen` | middleware | Idle timeout (30 минут) | httpOnly, secure, sameSite=strict, maxAge 8h |

Имена унифицированы на `edgedb-*` (старые `gel-*` удалены в #191/#193).
`/auth/logout` удаляет все три cookie на сервере.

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

HTMX `1.9.5` подключён через CDN (`unpkg`, `defer`) в `Layout.astro` и
`Dashboard.astro`. Fragment-роуты:

| Роут | Что отдаёт |
|------|-----------|
| `pages/telegram/apps/[id]/public-channels/partial.astro` | таблицу public-channels (batch add/remove) |
| `pages/cms/publications/partial.astro` | регион `#main-content`: список с фильтрами, форма create/update, delete |

Контракт: весь регион рендерит один `<Entity>Page.astro` внутри
`<div id="main-content">`; полная страница оборачивает его в `Dashboard`,
partial рендерит тот же компонент без layout. Формы шлют `hx-post` на
partial с `hx-target="#main-content" hx-swap="outerHTML"`; после мутации
partial ставит `HX-Push-Url` и возвращает регион с `Alert`. Тот же POST на
полный роут — no-JS fallback с редиректом.

- **Layout не добавляется автоматически.** Astro-страница возвращает ровно то,
  что в её шаблоне; layout — обычный компонент, который страница импортирует.
  Fragment-роут layout не импортирует, поэтому в ответе нет `<html>`/`<body>`.
- **`export const partial = true`** (Astro ≥ 3.4) убирает из ответа
  `<!DOCTYPE html>` и автодобавляемый `<head>`-контент (scoped `<style>`,
  hoisted scripts). Без него htmx вставил бы в страницу второй doctype и
  дубли стилей. Ограничение Astro: scoped-стили у partial-страницы
  вырезаются, поэтому фрагмент опирается на глобальный CSS (Tailwind).
- Оба условия закреплены тестом `src/utils/public-channels.test.ts`
  («fragment route stays a layout-free Astro partial»).
- **Разметка:** таблица живёт в `components/telegram/channels/PublicChannelsTable.astro`
  внутри `<div id="public-channels">`; две формы с `hx-post` на один роут и
  скрытым `name="intent"`:
  - `intent=add` — чекбоксы `active:<username>`, создаёт выбранные каналы;
  - `intent=delete` — чекбоксы `remove:<channelId>`, удаляет выбранные
    (`deleteTelegramChannelById`).
- **Замена:** `hx-target="#public-channels"` + `hx-swap="outerHTML settle:3s"`;
  после мутации роут перечитывает данные и отдаёт новый фрагмент.
- Чистая логика выбора — `src/utils/public-channels.ts`
  (`notAddedYet`, `picked`), загрузка — `src/utils/public-channels.server.ts`,
  покрытие — `src/utils/public-channels.test.ts`.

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

> Roadmap — перевести остальные сущности на тот же контракт
> (`TASKS/247-frontend-crud-program.md`).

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

- **`utils/cookies.ts`** — `getCookie`, `setCookie`, `generatePKCE`,
  `AUTH_BASE_URL`, `requireAuthBaseUrl()`, `tableEventListener`.
- **`utils/sanitize.ts`** — `sanitizePublicationHtml()`: allowlist
  `sanitize-html` для HTML из Telegram-постов (p/br/b/strong/i/em/u/s/a/
  code/pre/blockquote/ul/ol/li; только `href`/`rel`; http/https/mailto).
- **`utils/posthog.ts`** — `initPostHog()` + `captureEvent()`; ничего не
  делает без `PUBLIC_POSTHOG_API_KEY`; `autocapture: false` (в дашборде
  есть пользовательский текст).
- **`utils/observability.ts`** — web-vitals (LCP/INP/CLS/FCP/TTFB) и
  `error`/`unhandledrejection` → PostHog `client_error` (message + path,
  без PII, дедуп).
- **`common/constants/index.ts`** — `BASE_API_URL` из `GRAPHQL_API_URL`
  (default `http://localhost:4000/graphql`), нужен для server-side fetch
  в auth callback и onboarding.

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
  - `PUBLIC_POSTHOG_API_KEY`, `PUBLIC_POSTHOG_HOST` — для аналитики
    (без ключа PostHog полностью вырезается из бандла).
  - `GRAPHQL_API_URL` — default `http://localhost:4000/graphql`.
  - `PUBLIC_SITE_URL` — canonical/absolute redirects (build-time).
- Запущенный **api-gateway** на `:4000` (Apollo GraphQL endpoint), и
  EdgeDB/Gel instance с включённым `auth` extension.

## PWA

PWA удалён в #193: `src/pwa.ts`, `@vite-pwa/astro`, `vite-plugin-pwa` и
manifest-ссылки убраны как мёртвый scaffolding. `public/apple-touch-icon.png`
(180×180) остаётся для iOS.

## PostHog / Analytics

`utils/posthog.ts` инициализирует PostHog **lazy**, только в браузере
(`if (typeof window === 'undefined') return;`). Используется `autocapture`
и `capture_pageview`.

## Известные проблемы / Техдолг

| # | Проблема | Где | Решение |
|---|----------|-----|---------|
| 1 | HTMX-интеграция только в одном месте (PublicChannelsTable) | `telegram/apps/[id]/public-channels/partial.astro` | Расширить (см. `TASKS/56-logger-htmx-opisanie.md`) |
| 3 | `components/base/` частично дублирует navbar/sidebar | `src/components/base/` | Декомпозиция/унификация (T3) |
| 4 | CSP содержит `'unsafe-inline'` для scripts/styles (Quill/HTMX + inline bootstrap) | `middleware.ts` | Nonce-CSP после бандлинга редакторов (T3) |
| 5 | Нет Lighthouse CI / e2e для приватного приложения | CI | T3: Lighthouse с авторизованной сессией, Playwright smoke |
| 6 | `pnpm audit` падает с OOM на монорепо | CI | T3: audit только для production-deps в отдельном job |
| 7 | `telegram/bots/index.astro` использует заглушку `AppTable` | `pages/telegram/bots/index.astro` | Реализовать источник данных |
| 8 | Update канала правит только `username` в БД; title/about в Telegram не меняются | `telegram/channels/[id]/update.astro` | Экспортировать `channels.EditTitle` в telegram-service |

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

2026-12-10 — приведено в соответствие с кодом после #193 (T2 hardening):
единый `astro.config.mjs`, security headers + idle timeout, sanitizer,
observability, ESLint/tests/bundle budget, удалённые мёртвые layouts/PWA.
