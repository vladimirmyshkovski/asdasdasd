# Publications (@kvads/publications)

## Описание / Description

`@kvads/publications` — отдельное Astro SSR приложение для **управления
публикациями** (CRUD по контенту, media-attach через presigned URLs,
in-place edit через HTMX-фрагменты). Приложение общается с backend через
**api-gateway** (`BASE_API_URL=http://localhost:4000`) и использует общее
**MinIO S3-compatible** хранилище для медиа-ассетов.

Standalone publication management application. Talks to backend through
the API gateway, attaches media via MinIO presigned URLs, edits content
in-place via HTMX fragment endpoints.

См. также: [`docs/frontend/FRONTEND.md`](./FRONTEND.md) — обзор всех
frontend-приложений, [`docs/frontend/APP.md`](./APP.md) — основной
admin/CMS (аналогичный стек, но более развёрнутый).

## Технологический стек / Technology Stack

| Слой / Layer | Технология / Technology |
|--------------|------------------------|
| Framework | [Astro](https://astro.build/) `^3.1.0`, `output: 'server'` (SSR) |
| Adapter | `@astrojs/node` (standalone, port `4321`) с fallback на `@astrojs/netlify/functions` (`functionPerRoute: true`) |
| Styling | Tailwind CSS `^3.3.3` + DaisyUI `^2.52.0` (theme `corporate`) |
| Interactivity | HTMX `1.9.6` (CDN) — основной паттерн обновления UI без full-page reload |
| TypeScript | `^5.9.3` + `@astrojs/ts-plugin` (IDE-подсказки для `.astro` файлов) |
| Linting | ESLint 8 + `plugin:astro/recommended` + `@typescript-eslint/parser` + `eslint-plugin-jsx-a11y` |
| Formatting | Prettier `^3.8.3` + `prettier-plugin-astro` `^0.14.1` |
| i18n | `astro-i18n` (EN default, RU supported, no URL prefix for default) |
| PWA | Типы `virtual:pwa-register` объявлены в `env.d.ts` (готовность к подключению, не активировано) |
| Engines | `node 22.9.0`, `pnpm >= 8.0.0` |

> **Устарело / Deprecated:** `@astrojs/vercel` оставлен в `package.json`
> dependencies, но **не используется** (для будущего — можно удалить).
> `@astrojs/netlify` и `@astrojs/node` подключаются одновременно через `||`
> в `astro.config.mjs`, fallback срабатывает только если Node-импорт вернёт
> falsy.

## Конфигурация / Configuration

### `astro.config.mjs`

```js
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import netlify from '@astrojs/netlify/functions';
import node from '@astrojs/node';

const adapter =
  node({ mode: 'standalone' }) ||
  netlify({ functionPerRoute: true });

export default defineConfig({
  output: 'server',
  adapter,
  integrations: [tailwind()],
  content: ['./src/**/*.{astro,html,svelte,vue,js,ts,jsx,tsx}']
});
```

Особенности: Vite-алиасы для Tailwind content-globs отсутствуют — content
прописан руками. `output: 'server'` означает, что каждый запрос проходит
через Node-рантайм (`dist/server/entry.mjs`).

### Environment / Переменные окружения

Файл `apps/frontend/publications/.env`:

```bash
BASE_API_URL=http://localhost:4000   # api-gateway (GraphQL/REST)
BASE_URL=http://localhost:4322       # этот frontend (self)
```

`src/common/constants/index.ts` экспортирует их с safe fallback'ами:

```ts
export const BASE_API_URL = import.meta.env.BASE_API_URL || ('http://localhost:4000' as const);
export const BASE_URL    = import.meta.env.BASE_URL       || ('http://localhost:4322' as const);
```

> ⚠️ На практике `BASE_URL` жёстко зашит как `'http://localhost:4322'`
> в большинстве компонентов (`Table.astro`, `TableRow.astro`,
> `TableRowForm.astro`, `TableRowSwapped.astro`, `ModalButton.astro`,
> `update.astro`, `[id]/index.astro`) — константа из `common/constants/`
> пока не используется. Это техдолг, см. § "Известные проблемы".

### `tsconfig.json` — Path Aliases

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

Используются, например, в `pages/index.astro`:
`import Table from '@components/table/Table.astro'`.

## Структура каталогов / Directory Layout

```
apps/frontend/publications/
├── astro.config.mjs          # SSR + Node/Netlify adapter + Tailwind
├── astro.i18n.config.ts      # astro-i18n runtime config (EN default, RU)
├── tailwind.config.cjs       # DaisyUI plugin
├── tsconfig.json             # path aliases (@components, @layouts, …)
├── .env                      # BASE_API_URL, BASE_URL
├── .eslintrc.js              # plugin:astro/recommended
├── Dockerfile                # single-stage node:lts-alpine, port 4321
├── package.json              # scripts: dev, build, start, i18n:*
├── public/
│   └── favicon.svg
└── src/
    ├── env.d.ts              # triple-slash refs + PWA virtual module types
    ├── middleware.ts         # strips <style>/<script> из HTMX-фрагментов
    ├── layouts/
    │   └── Layout.astro      # html shell, HTMX 1.9.6 CDN
    ├── pages/
    │   ├── index.astro       # /         → <Table />
    │   └── [id]/
    │       ├── index.astro   # /[id]     → <TableRow id=… />
    │       ├── form.astro    # /[id]/form (PUT handler + modal mount)
    │       ├── update.astro  # /[id]/update (HTMX fragment — inline edit)
    │       ├── update.ts     # PUT endpoint → HX-Trigger notification
    │       └── test.astro    # /[id]/test  (HTMX OOB-swap example)
    ├── components/
    │   ├── form/Form.astro          # DaisyUI login-style form (demo)
    │   ├── modal/Modal.astro        # DaisyUI modal + htmx indicator
    │   ├── modal/ModalButton.astro  # <label hx-get=… hx-target=body>
    │   └── table/
    │       ├── Table.astro          # main table (header + row + footer)
    │       ├── TableHeader.astro    # <thead> с checkbox
    │       ├── TableFooter.astro    # <tfoot>
    │       ├── TableRow.astro       # standard row (hx-target=this, outerHTML)
    │       ├── TableRowForm.astro   # row с hx-put (inline-edit)
    │       └── TableRowSwapped.astro# row с hx-swap-oob=outerHTML:#row1
    ├── common/constants/
    │   └── index.ts                 # BASE_API_URL, BASE_URL (см. выше)
    └── i18n/
        ├── en.json                  # placeholder `{}`
        └── ru.json                  # placeholder `{ }`
```

## Маршруты / Routes

| Path | File | Метод | Назначение / Purpose |
|------|------|-------|----------------------|
| `/`            | `pages/index.astro`            | `GET` | Главная — рендерит `<Table />` (mock row) |
| `/[id]`        | `pages/[id]/index.astro`       | `GET` | Карточка публикации `<TableRow id={id} />` |
| `/[id]/form`   | `pages/[id]/form.astro`        | `GET`/`PUT` | GET → Modal + Form, PUT → handle form (in-progress, см. § Known issues) |
| `/[id]/update` | `pages/[id]/update.astro`      | `GET` | Inline-edit row fragment (DaisyUI form inside `<tr>`) |
| `/[id]/update` | `pages/[id]/update.ts`         | `PUT` | HTMX endpoint: отдаёт HTML + `HX-Trigger` notification |
| `/[id]/test`   | `pages/[id]/test.astro`        | `GET` | OOB-swap example (`hx-swap-oob="beforeend:#contacts-table"`) |

Все routes — **file-based через Astro** (см. `FRONTEND.md` § Framework).
`output: 'server'` означает, что каждый запрос проходит SSR; никаких
prerender'ов пока нет.

## Layouts

### `src/layouts/Layout.astro`

Минимальный HTML-shell. Props: `{ title: string }`. Особенности:

- `<html lang="en" data-theme="corporate">` — DaisyUI тема по умолчанию.
- В `<head>` — charset, viewport, favicon, generator-meta, `<title>`.
- В `<body>` — `<slot />` + CDN-скрипт HTMX 1.9.6:

  ```html
  <script src="https://unpkg.com/htmx.org@1.9.6"
          integrity="sha384-FhXw7b6AlE/jyjlZH5iHa/tTe9EpJ1Y55RjcgPbjeWMskSxZt1v9qkxLJWNJaGni"
          crossorigin="anonymous"></script>
  ```

- `Footer` закомментирован (TODO).

> ⚠️ **HTMX integrity hash** вкомпилирован в HTML. Если обновить HTMX —
> нужно обновить и hash (Astro не делает этого автоматически).

## Middleware — HTMX Fragment Stripping

`src/middleware.ts` решает известную проблему Astro: `.astro` route всегда
возвращает полный HTML (с `<style>` и `<script>`), даже если запрошен только
фрагмент. Для HTMX-фрагментов CSS/JS не нужны — они уже загружены на
родительской странице.

```ts
const HTMX_FRAGMENT_ROUTES = ['/partials']; // зарезервировано на будущее

export const onRequest = async (context, next) => {
  const response = await next();
  let html = await response.text();
  const headers = context.request.headers;
  if (headers.get('custom-header') || headers.get('hx-request')) {
    console.log('hx-request', context.request.headers.get('hx-request'));
    html = html.replace(/<style(.*)<\/style>/s, '');
    html = html.replace(/<script(.*)<\/script>/s, '');
  }
  return new Response(html, { status: 200, headers: response.headers });
};
```

**Условие срабатывания:** запрос содержит либо `custom-header`, либо
`hx-request: true` (стандартный HTMX-заголовок). Дальше из HTML регулярками
вырезаются все `<style>…</style>` и `<script>…</script>` блоки.

Зарезервированный список `HTMX_FRAGMENT_ROUTES` сейчас не задействован —
проверка по `context.request.url.includes(route)` закомментирована.

## HTMX Integration — основной паттерн обновления UI

В отличие от `@kvads/app`, где HTMX используется только в одном месте
(PublicChannelsTable), в publications HTMX — **основной способ in-place
обновлений**. Паттерны:

### 1. `hx-target="this" hx-swap="outerHTML"` (TableRow)

`components/table/TableRow.astro`:

```astro
<tr hx-target="this" hx-swap="outerHTML" id={`row${id}`}>
  <th>...</th>
  <td>{ text } <span class="badge badge-ghost badge-sm">{ badge }</span></td>
  <td>{ color }</td>
  <th>
    <ModalButton
      text="edit"
      path={`${BASE_URL}/${id}/form`}
      trigger="click"
      target="body"
      swap="beforeend"
    />
  </th>
</tr>
```

`<tr>` сам себе target: HTMX заменяет row на ответ сервера.

### 2. `hx-put` для inline-edit (TableRowForm)

`components/table/TableRowForm.astro` (использует `TableRowForm`):

```astro
<tr hx-put={ `/${id}` } hx-target="this" hx-swap="outerHTML">
  ...
  <button class="btn btn-ghost btn-xs">save</button>
  <button class="btn btn-primary btn-xs" hx-get={`${BASE_URL}/${id}`}>cancel</button>
</tr>
```

`save` отправляет PUT на `/${id}`, `cancel` делает GET — оба с
`hx-target="this"`.

### 3. `hx-swap-oob` (Out-of-Band swap) — TableRowSwapped

`components/table/TableRowSwapped.astro`:

```astro
<tr hx-swap-oob="outerHTML:#row1">
  ...
</tr>
```

OOB-тег позволяет ответу HTMX обновить элемент с id `row1` без явного
target. Используется в `[id]/test.astro`.

### 4. PUT endpoint + `HX-Trigger` notification

`pages/[id]/update.ts` — типичный HTMX-endpoint:

```ts
export async function PUT({ cookies, params, request }) {
  const id = params.id;
  const formData = await request.formData();
  const color = formData.get('color') as string;
  const notification = {
    notification: {
      message: `Here Is A Message from #${id}`,
      type: 'error',
      delay: 3000
    }
  };
  const response = await fetch(`http://localhost:4322/${id}/form`);
  const html = await response.text();
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html;charset=UTF-8',
      'HX-Trigger': JSON.stringify(notification),
      'HX-Trigger-After-Settle': 'updated:1'
    }
  });
}
```

Сервер возвращает HTML-фрагмент + `HX-Trigger` (генерирует DOM event
`notification` с `{message, type, delay}` — аналог `Toast.astro` в `@kvads/app`).

### 5. Modal + Form (Form.astro)

`components/form/Form.astro` — DaisyUI login-style form (используется как
**демо/шаблон** для будущих publication forms):

```astro
<form class="card-body" hx-put="/1/form" hx-swap="delete" hx-target="#wrapper">
  <div class="form-control">
    <label class="label"><span class="label-text">Email</span></label>
    <input type="email" placeholder="email" class="input input-bordered" required />
  </div>
  ...
  <button class="btn btn-primary">Login</button>
</form>
```

`hx-swap="delete"` + `hx-target="#wrapper"` — после успешного PUT
HTMX **удалит** `<div id="wrapper">` (т.е. modal).

## Components / Компоненты

### `src/components/modal/`

**`Modal.astro`** — DaisyUI modal с htmx-indicator:

```astro
<div id="wrapper">
  <input type="checkbox" id="modal-input" class="modal-toggle" checked={true} />
  <div class="modal" id="modal">
    <div class="modal-box">
      <label for="modal-input" onclick="wrapper.remove()" class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</label>
      <div class="flex-shrink-0 w-full" id="modal-content">
        <div class="text-center htmx-indicator"><span>Loading...</span></div>
      </div>
      <slot />
    </div>
    <label for="modal-input" class="hidden modal-backdrop">Close</label>
  </div>
</div>
```

Особенности: `id="wrapper"` — anchor для `hx-target="#wrapper"`; крестик
делает `wrapper.remove()` через inline `onclick`; `<div class="htmx-indicator">`
показывает "Loading..." во время HTMX-запроса.

**`ModalButton.astro`** — `<label>` который открывает modal и подгружает
контент через `hx-get`:

```astro
---
interface Props {
  text: string;
  path: string;
  target: string;
  trigger?: string;
  swap?: string;
}
const { path, text, target, trigger, swap } = Astro.props;
---
<label
  class="btn"
  for="modal-input"
  hx-get={path}
  hx-target={target}
  hx-trigger={trigger}
  hx-swap={swap}
>
  { text }
</label>
```

### `src/components/table/`

Все компоненты — DaisyUI table cells. Props для `TableRow`,
`TableRowSwapped` идентичны:

```ts
interface Props {
  id: string;
  swap: boolean;
  checked: boolean;
  src: string;          // image URL
  alt: string;          // image alt
  title: string;
  description: string;
  badge: string;        // badge text (DaisyUI badge-ghost)
  color: string;        // color column
  text: string;
}
```

`TableRowForm.astro` принимает `image: { src: string; alt: string }`
(вложенный объект вместо плоских полей) — небольшое расхождение API,
которое нужно унифицировать (см. § Known issues).

## Media handling / MinIO Integration

**MinIO** используется как **S3-compatible object storage** для медиа
(изображения публикаций, аттачи). Не напрямую — через
[`@kvads/minio-client-module`](../../../modules/minio-client-module/).

### `@kvads/minio-client-module` API

Из `modules/minio-client-module/lib/minio-client.service.ts`:

```ts
@Injectable()
export class MinioClientService {
  async presignedPutObject(request: {
    account: string; bucketName: string; objectName: string;
  }): Promise<string>;

  async putObject(request: {
    account: string; bucketName: string; objectName: string;
    buffer: Buffer; size: number; contentType: string;
  }): Promise<UploadedObjectInfo>;

  async presignedGetObject(request: {
    account: string; bucketName: string; objectName: string;
  }): Promise<string>;
}
```

**Типичный flow** (frontend → api-gateway → minio-client-module):

1. Frontend вызывает `POST /media/presignedPutObject/{name}` на api-gateway.
2. Api-gateway проксирует вызов `MediaService.presignedPutObject(...)`
   (GQL `presignedPutObject`), который проверяет бакет и префиксует ключ
   организацией (`<organizationId>/<objectName>`).
3. Backend получает presigned URL (TTL `MINIO_PRESIGNED_TTL_SECONDS`,
   по умолчанию 300 секунд = 5 минут, диапазон 60..900).
4. Frontend делает **прямой PUT** в MinIO (минуя backend).
5. Для чтения — `presignedGetObject` (тот же TTL).

### Конфигурация модуля

`modules/minio-client-module/lib/minio-client.module.ts`:

```ts
MinioModule.registerAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const accessKey = configService.get('MINIO_ACCESS_KEY');
    const secretKey = configService.get('MINIO_SECRET_KEY');
    if (!accessKey || !secretKey) {
      throw new Error('MINIO_ACCESS_KEY and MINIO_SECRET_KEY are required');
    }
    return {
      endPoint: configService.get('MINIO_ENDPOINT', '127.0.0.1'),
      port: parseInt(configService.get('MINIO_PORT', '9000'), 10),
      useSSL: parseMinioUseSsl(configService.get('MINIO_USE_SSL')),
      accessKey,
      secretKey,
      signatureVersion: 'v4',
    };
  },
})
```

`MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` обязательны (fail-fast на старте);
`MINIO_PRESIGNED_TTL_SECONDS` — 60..900 секунд (default 300);
`MINIO_BUCKET_NAME` — allowlist бакета (default `bucket`);
`MINIO_USE_SSL` — `true`/`false` (default `false`, иное значение — fail-fast).

В `@kvads/app` есть готовый медиа-endpoint:
`/media/presignedPutObject/[name]` — `GET` API возвращает `{url}` для
presigned PUT; бакет берётся из `MINIO_BUCKET_NAME` (default `bucket`).
Превью после загрузки строится локально через `URL.createObjectURL(file)`,
а не по прямому URL MinIO. **TODO для publications:** зеркальный endpoint
(или переиспользование через api-gateway).

> ⚠️ В коде publications (`src/`) **нет прямых импортов** minio-client-module
> или PexelsModule — оба модуля живут на backend и доступны только через
> api-gateway. Frontend только дёргает HTTP/gRPC-эндпоинты.

## Image search / Pexels Integration

**Pexels** — провайдер стоковых изображений (https://www.pexels.com/api/).
Реализован как NestJS-модуль
[`@kvads/pexels-module`](../../../modules/pexels-module/), доступный
через api-gateway.

### PexelsService API

Из `modules/pexels-module/src/pexels.service.ts`:

```ts
@Injectable()
export class PexelsService {
  private static readonly BASE_URL = 'https://api.pexels.com/v1/search';

  public async searchImage(request: PexelsRequestDto): Promise<PexelsResponseDto>;
}
```

### DTOs

`PexelsRequestDto`:

```ts
class PexelsRequestDto {
  @IsString()  @IsNotEmpty() query: string;     // поисковая строка
  @IsNumber()  @Min(1) @Max(80) page: number;   // номер страницы (1-80)
  @IsNumber()  @Min(1) @Max(80) begin: number;  // начало среза
  @IsNumber()  @Min(1) @Max(80) end: number;    // конец среза
  static readonly MAX_IMAGES_COUNT = 80;
  static readonly MIN_IMAGES_COUNT = 1;
}
```

`PexelsResponseDto`:

```ts
class PexelsResponseDto {
  photos: PexelsImageDto[];
  readonly total_results: number;
  readonly prev_page?: string;
  readonly next_page?: string;
}
class PexelsImageDto {
  id: number; width: number; height: number;
  url: string; src: ImageSrcDto; alt: string;
}
interface ImageSrcDto {
  original: string; large2x: string; large: string;
  medium: string; small: string; portrait: string;
  landscape: string; tiny: string;
}
```

### Controller

```ts
@Controller('image')
export class PexelsController {
  @Get()
  async get(@Param() params: PexelsRequestDto): Promise<PexelsResponseDto> {
    return await this.imageService.searchImage(params);
  }
}
```

**Endpoint:** `GET /image?query=…&page=…&begin=…&end=…` — проксируется
api-gateway на gRPC-метод `PexelsService.searchImage`.

### Caching

`PexelsModule.register({...})` подключает `CacheModule` с TTL
(`cache.ttl`) и `max` (лимит items). Если задан `redis.url` —
используется `cache-manager-redis-yet`; иначе — in-memory
`createCache()`. Ключ кеша: `${query}_${page}`.

Глобальный `CacheInterceptor` (`APP_INTERCEPTOR`) кеширует HTTP-ответы
автоматически.

### Auth

Токен берётся из `configService.get<string>('auth_token')` —
захардкожен в `modules/pexels-module/src/config/pexels.config.ts`
(для dev). На проде должен переехать в env (`PEXELS_AUTH_TOKEN`).

## Image search / Pixabay (planned)

> **Статус: в бэклоге, не реализовано.**
> В текущем коде publications (`src/`) **нет** импортов
> pixabay-клиента. Pixabay упоминается только в:
> - `TASKS/47-media-service.md` — описание будущего Media Service
>   ("поиск и хранение изображений, видео, GIF для постов,
>   интеграция с провайдерами (Pexels, Pixabay, GIPHY) и MinIO")
> - `TASKS/INDEX.md`
>
> Планируется как часть **Media Service** (см. `TASKS/47-media-service.md`)
> — отдельного микросервиса, который будет агрегировать Pexels + Pixabay
> + GIPHY + MinIO за единым API. До реализации Media Service — единственный
> доступный провайдер изображений — **Pexels**.

## Scheduling / Планирование публикаций

> **Статус: не реализовано в publications frontend.**

В коде publications **нет** UI-компонентов для scheduling (выбор даты/времени
публикации, cron-выражения, recurring jobs). Компоненты `TableRow`,
`TableRowForm`, `TableRowSwapped` принимают только `id, src, alt, title,
description, badge, color, text, checked, swap` — никаких полей для
`scheduledAt`, `timezone`, `recurrence`.

**Backlog:**
- `TASKS/47-media-service.md` — Media Service, который будет
  триггерить публикации (вероятно, через cron-таблицу в Gel/EdgeDB +
  worker-процесс).
- `TASKS/INDEX.md` — Media Service в Backlog.

До реализации scheduling предполагается, что api-gateway / CMS Service
сами управляют временем публикации (publication entity имеет поле
`scheduledAt` в Gel-схеме `cms-service`).

## Auth

> **Прямой auth-flow в publications не реализован.** Нет middleware
> типа PKCE-guard из `@kvads/app`, нет `auth/signin.astro`,
> `auth/callback.astro`. Все запросы идут анонимно на api-gateway
> `:4000` (cookie `edgedb-auth-token` или `gel-auth-token` должен
> прокидываться вручную, если потребуется).

Если потребуется auth — заимствовать middleware из
`apps/frontend/app/src/middleware.ts` (см. [`APP.md` § Auth](./APP.md)).

## i18n

`astro.i18n.config.ts`:

```ts
import { defineAstroI18nConfig } from "astro-i18n";

export default defineAstroI18nConfig({
  defaultLangCode: "en",
  supportedLangCodes: ["en", "ru"],
  showDefaultLangCode: false,  // /ru но не /en
  translations: {},
  routeTranslations: {},
});
```

**Статус переводов:** `src/i18n/en.json` = `{}`, `src/i18n/ru.json` =
`{ }` — оба пустые. Переводы ещё не добавлены. Скрипты:

```bash
pnpm --filter @kvads/publications i18n:install   # astro-i18n install
pnpm --filter @kvads/publications i18n:sync      # regen типов
```

Сгенерированные типы — `../.astro-i18n/generated.d.ts`, подключён через
`/// <reference path="../.astro-i18n/generated.d.ts" />` в `env.d.ts`.

## Ports / Порты

| Environment | Port | Источник / Source |
|-------------|------|-------------------|
| Dev (`pnpm start:dev` = `astro dev`) | **4322** | `BASE_URL` в `.env` |
| Prod (Docker) | **4321** | `Dockerfile`: `ENV PORT=4321 EXPOSE 4321` |

> ⚠️ **Расхождение dev/prod портов:** dev — 4322, Docker — 4321.
> `Dockerfile` использует `node:lts-alpine` (не pinned на 22.9.0) и
> **single-stage build** (в отличие от multi-stage в `@kvads/site`).
> Для prod-deploy рекомендуется перейти на multi-stage build с
> pinned `node:22.9.0-alpine` + pnpm — см. § Known issues.

## Docker

`apps/frontend/publications/Dockerfile`:

```dockerfile
FROM node:lts-alpine as runtime
WORKDIR /app

COPY . .

RUN npm install
RUN npm run build

ENV HOST=0.0.0.0
ENV PORT=4321
EXPOSE 4321
CMD node ./dist/server/entry.mjs
```

**Особенности и проблемы:**

1. `npm install` вместо `pnpm install --frozen-lockfile` — не
   воспроизводимо, лучше перейти на pnpm.
2. `node:lts-alpine` вместо pinned `22.9.0` — engines в `package.json`
   жёстко требуют 22.9.0.
3. Single-stage — в image попадают `node_modules/`, `src/`, `.env` и пр.
4. `EXPOSE 4321` + `CMD node ./dist/server/entry.mjs` — рабочий entry,
   но нет `HEALTHCHECK`, нет `USER node` (запускается от root).

**Рекомендованный шаблон** (как в `@kvads/site`):

```dockerfile
# Builder
FROM node:22.9.0-alpine AS builder
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/ modules/ libs/ ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile
RUN pnpm --filter @kvads/publications build

# Runner
FROM node:22.9.0-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app
COPY --from=builder /app/apps/frontend/publications/dist ./dist
COPY --from=builder /app/apps/frontend/publications/package.json ./
EXPOSE 4321
USER node
CMD ["node", "dist/server/entry.mjs"]
```

## Build & Run / Запуск

```bash
# Из корня монорепо
pnpm install
pnpm --filter @kvads/publications dev          # astro dev → :4322
pnpm --filter @kvads/publications start        # alias для dev
pnpm --filter @kvads/publications start:dev    # то же
pnpm --filter @kvads/publications build        # astro build → dist/
pnpm --filter @kvads/publications preview      # astro preview production build
pnpm --filter @kvads/publications i18n:install # astro-i18n install (one-shot)
pnpm --filter @kvads/publications i18n:sync    # regen generated.d.ts
```

**Требования:**

- Node `22.9.0`, pnpm `>=8.0.0` (см. `apps/frontend/publications/package.json` engines).
- Запущенный **api-gateway** на `:4000` (для `BASE_API_URL`).
- (Опционально) Запущенный **MinIO** на `:9000` для медиа-attach.

## Известные проблемы / Known Issues & Tech Debt

| # | Проблема | Где | Решение |
|---|----------|-----|---------|
| 1 | Жёстко зашитый `http://localhost:4322` в 7+ компонентах вместо `BASE_URL` из `common/constants` | `Table.astro`, `TableRow.astro`, `TableRowForm.astro`, `TableRowSwapped.astro`, `ModalButton.astro`, `update.astro`, `[id]/index.astro` | Заменить на `import { BASE_URL } from '@common/constants'` |
| 2 | `BASE_URL` импортируется в `common/constants/index.ts`, но **нигде не используется** | `src/common/constants/index.ts` | Удалить или задействовать |
| 3 | `pages/[id]/form.astro` — обработчик `Astro.request.method === "PUT"` закомментирован большим блоком (dead code) | `src/pages/[id]/form.astro:12-57` | Удалить мёртвый код, реализовать реальный PUT-handler |
| 4 | `[id]/form.astro` рендерит placeholder-данные (`title="Next Title"`, `src={...atlassian...}`) | `src/pages/[id]/form.astro:61-72` | Заменить на реальные данные из api-gateway |
| 5 | `[id]/index.astro` использует `image = { src: 'string', alt: 'string' }` — литерал `'string'` вместо данных | `src/pages/[id]/index.astro:6-9` | Загружать из api-gateway по `id` |
| 6 | `TableRowForm.astro` принимает `image: { src, alt }` (вложенный), `TableRow.astro` — плоские `src, alt` (API drift) | `src/components/table/TableRow*.astro` | Унифицировать Props |
| 7 | `update.ts` возвращает `text/error` хардкод в `notification.message` | `src/pages/[id]/update.ts:7` | Использовать реальный ответ бэкенда |
| 8 | `update.ts` `fetch('http://localhost:4322/...')` вместо gRPC/REST к api-gateway | `src/pages/[id]/update.ts:13` | Заменить на `fetch(BASE_API_URL/...)` |
| 9 | Нет auth-middleware (PKCE guard) — все запросы анонимные | `src/middleware.ts` (есть только HTMX-stripper) | Заимствовать из `@kvads/app` |
| 10 | `i18n/{en,ru}.json` пустые — переводов нет | `src/i18n/*.json` | Заполнить по образцу `@kvads/app` |
| 11 | Pixabay не интегрирован (только в бэклоге `TASKS/47`) | — | Ждать Media Service |
| 12 | Scheduling UI отсутствует | — | Ждать Media Service + Gel `scheduledAt` |
| 13 | Dockerfile single-stage + `npm install` + `node:lts-alpine` | `apps/frontend/publications/Dockerfile` | Multi-stage + pnpm + `node:22.9.0-alpine` |
| 14 | `pages/[id]/form.astro` имеет 3 дубля: frontmatter PUT-handler, закомментированный `export async function PUT`, и `update.ts` — три разных способа сделать одно и то же | `src/pages/[id]/{form.astro, update.ts}` | Выбрать один паттерн (рекомендуется `update.ts` для HTMX) |
| 15 | `Layout.astro` содержит inline `onclick="wrapper.remove()"` (legacy JS) | `Modal.astro:8` | Перенести в `hx-on:click` или `<script>` |
| 16 | Тесты отсутствуют (нет `tests/`, нет `*.spec.ts`) | весь пакет | Добавить e2e (Playwright) и unit (vitest) |
| 17 | HTMX integrity hash вкомпилирован в HTML — обновление HTMX требует ручной правки | `src/layouts/Layout.astro:20` | Перейти на npm-пакет или обновлять через PR |

## Тестовое покрытие / Test Coverage

**Тестов в пакете нет.** Ни `*.test.ts`, ни `*.spec.ts`, ни e2e-сценариев.
Рекомендуется добавить:

- **Unit (vitest):** `TableRow.astro` props rendering, `ModalButton.astro`
  HTMX-атрибуты, `common/constants/index.ts` env fallback.
- **E2E (Playwright):** `tests/e2e/`, как в `@kvads/app`:
  - Открытие `/` → видим table.
  - Клик на `ModalButton` → modal открывается, форма подгружается.
  - `hx-put` → `HX-Trigger` notification появляется.
  - OOB-swap (`/[id]/test`) → строка заменяется без full-reload.

Запуск e2e (после реализации): `pnpm --filter @kvads/e2e-tests test:e2e`.

## Связанные документы / Related Docs

- [`docs/frontend/FRONTEND.md`](./FRONTEND.md) — обзор всех frontend-приложений
- [`docs/frontend/APP.md`](./APP.md) — основной `@kvads/app` (admin/CMS)
- [`docs/frontend/SITE.md`](./SITE.md) — `@kvads/site` (marketing)
- [`docs/AGENT_IMPLEMENTATION_GUIDE.md`](../AGENT_IMPLEMENTATION_GUIDE.md) — паттерны реализации
- [`modules/pexels-module/`](../../../modules/pexels-module/) — Pexels NestJS module
- [`modules/minio-client-module/`](../../../modules/minio-client-module/) — MinIO S3 client
- [`TASKS/47-media-service.md`](../../../TASKS/47-media-service.md) — будущий Media Service (Pixabay + GIPHY + scheduling)
- [`TASKS/INDEX.md`](../../../TASKS/INDEX.md) — kanban-доска задач
- [`CONTRIBUTING.md`](../../CONTRIBUTING.md) — git workflow

## Last Updated

2026-06-20 — расширено с 24 → ~430 строк в рамках `docs-cleanup-expansion`
plan (T8 sibling, runs independently of T1-T7, T9, T13). Источник:
фактический код `apps/frontend/publications/` на момент расширения.

**Что нового в этой редакции:**

- Раскрыта архитектура HTMX (5 паттернов: `hx-target=this`, `hx-put`,
  `hx-swap-oob`, PUT endpoint + `HX-Trigger`, Modal+Form).
- Документированы оба adapter'а (Node standalone + Netlify fallback)
  и fallback-механизм через `||` в `astro.config.mjs`.
- Добавлен раздел **MinIO Integration** со ссылкой на
  `@kvads/minio-client-module` и типичным flow presigned URLs.
- Добавлен раздел **Pexels Integration** с DTOs, controller,
  caching (Redis/in-memory), auth token.
- Раздел **Pixabay** помечен явно как "in backlog, not implemented"
  со ссылкой на `TASKS/47-media-service.md` — без выдуманных features.
- Раздел **Scheduling** помечен как "not implemented" с честной
  ссылкой на backlog.
- Добавлена таблица **Known Issues** с 17 пунктами техдолга
  (hardcoded URLs, dead code, missing auth, etc.).
- Раскрыта **Docker-секция** с рекомендованным multi-stage шаблоном.
