# App (@kvads/app)

## Description
Main application - полноценный admin/CMS для управления публикациями, заказами, Telegram ботами и платежами.

## Technology
- **Framework**: Astro SSR (Node adapter)
- **UI**: React + Svelte components, Tailwind, DaisyUI
- **State**: nanostores
- **API**: Apollo Client (GraphQL)
- **Validation**: Yup
- **PWA**: Vite PWA plugin + Partytown

## Pages Structure

| Path | Description |
|------|-------------|
| `/` | Home |
| `/auth/*` | Auth (signin, signup, callback, profile, settings) |
| `/calendar` | Calendar view |
| `/cms/*` | CMS (executions, orders, plans, publications) |
| `/media/presignedPutObject` | Media upload |
| `/payments/*` | Invoices, operations, plans |
| `/telegram/*` | Bots, apps, channels management |

## Key Components

### Base
- Alert, Drawer, Footer, LanguageSwitcher, Navbar, Navbar3, Sidebar, ThemeSwitcher, Toast

### Domain
- `ads/` - AdForm.svelte, AdTable.svelte
- `auth/` - login, logout, signup
- `calendar/` - CalendarView (React)
- `cms/` - orders, plans, publications CRUD
- `telegram/` - apps, bots, channels management
- `clients/`, `companies/`, `creatives/`, `media/`, `payment/`

## Layouts
- BaseLayout.astro, Dashboard.astro, Default.astro, Layout.astro, Layout2.astro

## Store
- `src/store/auth.ts`, `banner.ts` (nanostores)

## Middleware
- `middleware2.ts`, `middleware3.ts`, `middleware4.ts`
