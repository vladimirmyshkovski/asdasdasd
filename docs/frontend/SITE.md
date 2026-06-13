# Site (@kvads/site)

## Description
Marketing website with internationalization (i18n) support.

## Technology
- **Framework**: Astro Static + SSR hybrid (Node/Netlify adapter)
- **UI**: Tailwind, DaisyUI, Zod
- **i18n**: Enabled (English, Russian)

## Pages Structure

### English
| Path | Description |
|------|-------------|
| `/` | Home page |
| `/404` | Not found page |

### Russian
| Path | Description |
|------|-------------|
| `/ru` | Russian home |
| `/ru/about` | About page |
| `/ru/404` | Russian 404 |

## Components
- `base/` - Base UI components
- `pages/` - Page-specific components

## Content
- `src/content/` - Content collections
- `src/content/news/` - News articles
- `src/content/schemas/` - Content schemas

## i18n Configuration
- `src/i18n/` - Internationalization setup
- Language switcher in base components

## Ports
- **2999** - Development server
