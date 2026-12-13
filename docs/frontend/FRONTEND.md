# Frontend Overview

## Framework: Astro

Все frontend приложения используют **Astro** как основной фреймворк с file-based routing.

**Архитектура**: Astro SSR + HTMX. Frontend — MPA: Astro-страница обращается
к GraphQL (`@kvads/gql`) и возвращает готовый HTML; submit формы — полный
reload. Точечные обновления — HTMX-фрагментами: отдельный роут
`**/partial.astro`, который **не импортирует layout** и возвращает только
разметку фрагмента, а `hx-target`/`hx-swap` заменяют её в странице (см.
`APP.md` § HTMX Integration). `export const partial` в Astro не существует —
это была пустышка.

**Без фреймворков**: Никаких Svelte, React, Vue. Только чистые `.astro` файлы + нативный HTML/CSS/JS. Формы — обычный HTML, обрабатываются Astro backend.

## Apps

| App | Purpose | Output Mode | Ports |
|-----|---------|-------------|-------|
| `@kvads/app` | Main application - admin/CMS для управления публикациями, заказами, Telegram ботами, платежами | SSR (Node) | 3000 |
| `@kvads/publications` | Publication management | SSR (Node/Netlify) | - |
| `@kvads/site` | Marketing website с i18n | Static + SSR hybrid | 2999 |

## Technology Stack

### All Apps
- Astro + integrations
- Tailwind CSS + DaisyUI
- TypeScript

### App-specific
- **app**: Apollo Client (`@kvads/gql`), nanostores (state: `store/auth.ts`, `store/banner.ts`), PWA (`@vite-pwa/astro`)
- **publications**: ESLint, Prettier
- **site**: Zod, ESLint (stricter)

## Auth Flow (PKCE против EdgeDB UI)

**Не через auth-service gRPC!** Аутентификация работает напрямую с EdgeDB's built-in auth UI:

1. Astro SSR endpoint (`pages/auth/signin.astro`) генерирует PKCE verifier/challenge
2. Redirect на `${GEL_AUTH_BASE_URL}/ui/signin?challenge=...`
3. EdgeDB UI обрабатывает credentials
4. Callback на `pages/auth/callback.astro` обменивает `code` на `auth_token` через `${GEL_AUTH_BASE_URL}/token?code=...&verifier=...`
5. `auth_token` сохраняется в httpOnly cookie `edgedb-auth-token`
6. `auth-service` (gRPC) используется только для `getCurrentAccount` валидации JWT другими сервисами

## Удалено (deprecated)

Удалено в коммите по очистке:
- `@astrojs/react`, `@astrojs/svelte`, `@astrojs/netlify`, `@astrojs/vercel`, `@astrojs/partytown`
- `react`, `react-dom`, `@heroicons/react`
- `yup`, `flowbite`, `moment`
- Все `*.svelte`, `*.tsx`, `*.form.*` файлы в `apps/frontend/app/src/`
- `api-gateway/src/old-auth/` (deprecated REST-based auth)
- `api-gateway/src/auth/auth.resolver.ts` (signIn/signUp/callback mutations)
- Методы `signIn/signUp/callback/sendPasswordResetEmail/resetPassword` в `api-gateway/src/auth/auth.service.ts` (PKCE теперь в Astro backend)

## Last Updated
2026-06-03 - Atlas orchestrator
