# Frontend Overview

## Framework: Astro

Все frontend приложения используют **Astro** как основной фреймворк с file-based routing.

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
- **app**: React, Apollo Client, Flowbite, Yup, nanostores, Partytown, PWA
- **publications**: ESLint, Prettier
- **site**: Zod, ESLint (stricter)
