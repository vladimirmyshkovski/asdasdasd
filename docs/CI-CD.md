# CI-CD

> CI/CD пайплайны GitHub Actions: триггеры, джобы, секреты, окружения.

---

## Обзор

Проект использует **7 GitHub Actions workflows**, организованных по принципу **reusable workflows** (`workflow_call`):
компоненты подключаются друг к другу через `uses:` с параметрами `with:` и `secrets: inherit`.

### Таблица workflow файлов

| Файл | Назначение | Тип |
|------|-----------|-----|
| `dev.yml` | Главный CI для PR в `develop` (quality-gate → build PR image → e2e) | Основной (trigger) |
| `quality-gate.yml` | Линтинг и сборка | Reusable (`workflow_call`) |
| `e2e.yml` | E2E тесты (REST + GraphQL) — пуллит переданный `tag` | Reusable (`workflow_call`) |
| `build.yml` | Сборка + пуш Docker-образов (триггеры: PR, push to develop, call, dispatch) | Reusable + trigger |
| `push.yml` | **DEPRECATED** — пуш логика переехала в `build.yml` | — |
| `deploy.yml` | Деплой на сервер по SSH | Reusable (`workflow_call`) |
| `release.yml` | Релиз через semantic-release | Trigger + manual |

### Диаграмма вызовов

```
dev.yml (PR → develop)
  ├── quality-gate.yml           (lint + pnpm build:sequential)
  │     ├── lint        (pnpm lint)
  │     └── build       (pnpm build:sequential)
  ├── task-lifecycle-check (§2.5)
  ├── build.yml                  ← PR image, tagged pr-{N}-{sha}, pushed to ghcr.io
  │     └── matrix: api-gateway, auth-service, cms-service,
  │                telegram-service, app, site
  └── e2e.yml (needs: build)     ← pulls the same pr-{N}-{sha} tag, tests PR source
        └── make -C infra/ci up  (TAG=pr-{N}-{sha} → docker compose uses ${TAG})

build.yml (push to develop)
  └── matrix: 6 services, auto-tagged develop-{sha} + latest

release.yml (после E2E Tests или вручную)
  └── semantic-release
```

---

## dev.yml — Dev CI

**Путь:** `.github/workflows/dev.yml`

### Триггеры

| Событие | Условие |
|---------|---------|
| `pull_request` | `branches: [develop]` |

### Права

```yaml
permissions:
  contents: read
```

### Параллельные джобы

#### 1. `quality-gate` — Quality Gate

Вызывает reusable workflow `quality-gate.yml` (см. соответствующий раздел).

```yaml
jobs:
  quality-gate:
    name: Quality Gate
    uses: ./.github/workflows/quality-gate.yml
```

#### 2. `task-lifecycle-check` — Проверка жизненного цикла задачи

Проверяет соблюдение правил §2.5 CONTRIBUTING.md и §8 VALIDATION.md.

**Условие:** `if: github.event_name == 'pull_request'`

**Шаги:**

1. **`§2.5 Step 1 — PR body not empty`** — тело PR не пустое

   ```bash
   if [ -z "$PR_BODY" ]; then
     echo "❌ PR body is empty. §2.5 Step 1 requires a meaningful description."
     exit 1
   fi
   ```

2. **`§2.5 Step 1 — Task reference`** — в теле PR есть ссылка на задачу

   ```bash
   if echo "$BODY" | grep -Eq '(Closes #[0-9]+|TASKS/[A-Za-z0-9_-]+\.md)'; then
   ```

   Принимает формат `Closes #N` или `TASKS/N-slug.md`.

3. **`§2.5 Steps 2-6 — Lifecycle checkboxes`** — все чекбоксы §2.5 заполнены

   ```bash
   for STEP in "Step 1" "Step 2" "Step 3" "Step 4" "Step 5" "Step 6"; do
     if echo "$BODY" | grep -q "\[ \].*${STEP}"; then
       exit 1
   ```

   Если найден хотя бы один незаполненный чекбокс с текстом `Step N` —fail.

4. **`§8 Done Criteria checkboxes`** — все Done Criteria заполнены

   ```bash
   if echo "$BODY" | grep -q '\[ \]'; then
     UNCHECKED=$(echo "$BODY" | grep -c '\[ \]')
     exit 1
   ```

   Наличие любого `'[ ]'` (unchecked checkbox) вызывает ошибку.

5. **`§8 Chat-confirm rule`** — подтверждение в чате получено

   ```bash
   if echo "$BODY" | grep -qi 'chat-confirm\|✅ Chat-Confirm\|chat confirm'; then
   ```

   Требуется явное упоминание `chat-confirm`, `✅ Chat-Confirm` или `chat confirm` в теле PR.

#### 3. `build-pr-image` — Сборка PR-образа (NEW в TASKS/99)

**Условие:** `if: github.event_name == 'pull_request'`, `needs: quality-gate`.

Собирает и пушит 6 сервисов из матрицы `build.yml` под PR-специфичным тегом
`pr-{N}-{short-sha}`, чтобы последующий `e2e` job мог затестить именно код PR,
а не stale `latest` (см. KNOWN_ISSUES.md #1 и TASKS/99).

```yaml
jobs:
  build-pr-image:
    name: Build PR image
    needs: quality-gate
    if: github.event_name == 'pull_request'
    permissions:
      contents: read
      packages: write
    uses: ./.github/workflows/build.yml
    secrets: inherit
    with:
      push-images: true
      tag: pr-${{ github.event.pull_request.number }}-${{ github.event.pull_request.head.sha }}
```

#### 4. `e2e` — E2E тесты (активен с TASKS/99)

**Условие:** `needs: [quality-gate, build-pr-image]`.

Тянет образы с тем же `pr-{N}-{short-sha}` тегом, что и `build-pr-image`,
прогоняет `pnpm test:e2e` против PR source.

```yaml
jobs:
  e2e:
    name: E2E Tests
    needs: [quality-gate, build-pr-image]
    uses: ./.github/workflows/e2e.yml
    secrets: inherit
    with:
      setup-infra: true
      run-gql: false
      tag: pr-${{ github.event.pull_request.number }}-${{ github.event.pull_request.head.sha }}
```

### Закомментированные джобы

```yaml
# deploy:
#   needs: e2e
#   uses: ./.github/workflows/deploy.yml
#   with:
#     environment: dev
#   secrets: inherit
```

`deploy` оставлен закомментированным до готовности preprod/prod окружений
(отдельная задача — см. TASKS/26, TASKS/25).

**Причина:** e2e закомментирован, так как `kvads-local-base` образ слишком тяжёлый для GitHub runner.
Альтернатива — запуск `pnpm test` напрямую без Docker.

### Переменные окружения

```yaml
env:
  HUSKY: 0
```

`HUSKY: 0` отключает husky pre-commit хуки на CI.

### Concurrency

```yaml
concurrency:
  group: dev-${{ github.ref }}
  cancel-in-progress: true
```

При новом push в тот же PR предыдущий раннер отменяется.

---

## quality-gate.yml — Quality Gate

**Путь:** `.github/workflows/quality-gate.yml`

### Триггеры

| Событие | Примечание |
|---------|-----------|
| `workflow_call` | Вызывается из `dev.yml` и других workflow |

### Джобы

#### 1. `lint` — Линтинг

| Параметр | Значение |
|----------|---------|
| `runs-on` | `ubuntu-latest` |
| `node-version` | `22.9.0` |
| `pnpm` | `v9` |

**Шаги:**

1. `actions/checkout@v4` — checkout репозитория
2. `pnpm/action-setup@v4` (version: 9) — установка pnpm
3. **Get pnpm store path** — определяет путь к кэшу store:

   ```bash
   echo "store-path=$(pnpm store path --silent)" >> "$GITHUB_OUTPUT"
   ```

4. `actions/setup-node@v4` (node-version: 22.9.0, cache: pnpm)
5. **Restore pnpm store cache** — восстанавливает зависимости из кэша:

   ```yaml
   uses: actions/cache@v4
   with:
     path: ${{ steps.pnpm-cache.outputs.store-path }}
     key: ${{ runner.os }}-pnpm-store-${{ hashFiles('pnpm-lock.yaml') }}
     restore-keys: |
       ${{ runner.os }}-pnpm-store-
   ```

6. **Install protoc** — системный пакет для компиляции `.proto` файлов:

   ```bash
   sudo apt-get update && sudo apt-get install -y protobuf-compiler
   ```

7. `pnpm install --frozen-lockfile` — установка зависимостей (без изменений `pnpm-lock.yaml`)
8. `pnpm run --parallel lint` — запуск линтинга всех пакетов параллельно

#### 2. `build` — Сборка

| Параметр | Значение |
|----------|---------|
| `runs-on` | `ubuntu-latest` |
| `needs` | `lint` |
| `node-version` | `22.9.0` |
| `pnpm` | `v9` |

**Шаги:** аналогичны `lint`, но:

1. Все шаги до `pnpm install --frozen-lockfile` — те же
2. Завершающий шаг:

   ```bash
   pnpm build:sequential
   ```

   `build:sequential` — последовательная сборка в порядке зависимостей.
   **Важно:** параллельная сборка (`pnpm build`) работает только после успешного
   `build:sequential` для инкрементных сборок.

### Переменные окружения

```yaml
env:
  HUSKY: 0
```

### Concurrency

```yaml
concurrency:
  group: atomic-quality-gate-${{ github.ref }}
  cancel-in-progress: true
```

---

## e2e.yml — E2E Тесты

**Путь:** `.github/workflows/e2e.yml`

### Триггеры

| Событие | Примечание |
|---------|-----------|
| `workflow_call` | Входные параметры определяют поведение |

### Входные параметры (`inputs`)

| Параметр | Тип | По умолчанию | Описание |
|----------|-----|-------------|----------|
| `setup-infra` | `boolean` | `true` | Запускать тестовую инфраструктуру (`make -C infra/ci up`) |
| `run-gql` | `boolean` | `false` | Запускать GraphQL/Playwright тесты |
| `tag` | `string` | `latest` | Тег образа из registry. Caller (`dev.yml`) передаёт `pr-{N}-{sha}`, чтобы тестировать код PR, а не stale `latest` |

### Джобы

#### 1. `e2e-rest` — REST E2E тесты

| Параметр | Значение |
|----------|---------|
| `runs-on` | `ubuntu-latest` |

**Шаги:**

1. `actions/checkout@v4`
2. **Build base image** (conditional: `setup-infra == true`)

   ```bash
   docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .
   ```

3. **Setup test infrastructure** (conditional: `setup-infra == true`)

   ```bash
   make -C infra/test up
   ```

4. pnpm setup (аналогично другим workflow)
5. `pnpm install --frozen-lockfile`
6. **Run REST E2E tests**

   ```bash
   pnpm --filter @kvads/e2e-tests test:e2e
   ```

#### 2. `e2e-gql` — GraphQL / Playwright тесты

| Параметр | Значение |
|----------|---------|
| `runs-on` | `ubuntu-latest` |
| `if` | `inputs.run-gql == true` |

**Шаги:** аналогичны `e2e-rest`, но завершающий шаг:

```bash
pnpm exec playwright install --with-deps
pnpm exec playwright test
```

`playwright install --with-deps` устанавливает браузеры Chromium,
необходимые для GraphQL UI тестов.

### Переменные окружения

```yaml
env:
  HUSKY: 0
```

### Concurrency

```yaml
concurrency:
  group: atomic-e2e-${{ github.ref }}
  cancel-in-progress: true
```

---

## push.yml — DEPRECATED

**Путь:** `.github/workflows/push.yml`

> **Статус:** DEPRECATED с TASKS/99. Логика пуша переехала в `build.yml`.
> Файл сохранён как redirect (с явным `exit 1`) — если кто-то ссылается на
> старый workflow, он получит понятную ошибку вместо молчаливого no-op.

Заменено на:
- `build.yml` триггер `push: branches: [develop]` → auto-push с тегами `develop-{sha}` + `latest`
- `build.yml` триггер `pull_request` (через `dev.yml`) → auto-push с тегом `pr-{N}-{sha}`
- `build.yml` input `push-images: true` (через `workflow_call`) → push с caller-provided `tag`

---

## deploy.yml — Deploy

**Путь:** `.github/workflows/deploy.yml`

### Триггеры

| Событие | Примечание |
|---------|-----------|
| `workflow_call` | Вызывается после e2e (когда будет раскомментирован) |

### Входные параметры

| Параметр | Тип | По умолчанию | Описание |
|----------|-----|-------------|---------|
| `environment` | `string` | `dev` | Deployment environment (`dev`, `preprod`, `prod`) |

### Джобы

#### `deploy` — Деплой по SSH

| Параметр | Значение |
|----------|---------|
| `runs-on` | `ubuntu-latest` |

**Шаги:**

1. `actions/checkout@v4` (fetch-depth: 0 — для получения всего git history)
2. **Login to GitHub Container Registry**

   ```yaml
   uses: docker/login-action@v3
   with:
     registry: ghcr.io
     username: ${{ github.actor }}
     password: ${{ secrets.GHCR_PAT }}
   ```

3. **Deploy via SSH**

   ```yaml
   uses: appleboy/ssh-action@v1.0.3
   with:
     host: ${{ secrets.SSH_HOST }}
     username: ${{ secrets.SSH_USER }}
     port: ${{ secrets.SSH_PORT }}
     key: ${{ secrets.SSH_PRIVATE_KEY }}
     envs: ENVIRONMENT
     script: |
       export ENVIRONMENT=${{ inputs.environment }}
       if [ "$ENVIRONMENT" = "dev" ]; then
         tag="latest"
       else
         tag="stable"
       fi
       docker compose -f infra/development/docker-compose.yml pull
       docker compose -f infra/development/docker-compose.yml up -d --remove-orphans
   ```

   Логика выбора тега:
   - `environment: dev` → `tag="latest"`
   - Все остальные → `tag="stable"`

   Деплой производится через `docker compose pull` + `docker compose up -d`.

### Секреты (Secrets)

| Секрет | Описание |
|--------|---------|
| `GHCR_PAT` | Personal Access Token для GHCR.io (логин) |
| `SSH_HOST` | IP или hostname сервера |
| `SSH_USER` | Имя пользователя для SSH |
| `SSH_PORT` | Порт SSH (по умолчанию 22) |
| `SSH_PRIVATE_KEY` | Приватный SSH ключ для аутентификации |

### Переменные окружения

```yaml
env:
  HUSKY: 0
```

### Concurrency

```yaml
concurrency:
  group: atomic-deploy-${{ github.ref }}
  cancel-in-progress: false
```

---

## build.yml — Docker Build (build + push)

**Путь:** `.github/workflows/build.yml`

### Триггеры

| Событие | Условие | Поведение |
|---------|---------|-----------|
| `pull_request` | `branches: [develop]` (через `dev.yml`) | Build + push с тегом `pr-{N}-{short-sha}` |
| `push` | `branches: [develop]` | Build + push с тегами `develop-{short-sha}` + `latest` |
| `workflow_call` | input `push-images: true` | Build + push с caller-provided `tag` (or auto) |
| `workflow_call` | input `push-images: false` (default) | Build only (no push) |
| `workflow_dispatch` | manual | Build + push с caller-provided `tag` (or auto) |

### Входные параметры (`inputs`)

| Параметр | Тип | По умолчанию | Описание |
|----------|-----|-------------|----------|
| `push-images` | `boolean` | `false` | Пушить ли собранные образы в registry. Авто-true при `push`/`pull_request` triggers |
| `tag` | `string` | `''` | Явный тег образа. Переопределяет auto-tagging по event |

### Матрица сборки (6 сервисов)

| Сервис | Dockerfile |
|--------|-----------|
| `api-gateway` | `apps/backend/api-gateway/Dockerfile` |
| `auth-service` | `apps/backend/auth-service/Dockerfile` |
| `cms-service` | `apps/backend/cms-service/Dockerfile` |
| `telegram-service` | `apps/backend/telegram-service/Dockerfile` |
| `app` | `apps/frontend/app/Dockerfile` |
| `site` | `apps/frontend/site/Dockerfile` |

### Джобы

#### `build-and-push` — Сборка и пуш Docker-образов

| Параметр | Значение |
|----------|---------|
| `runs-on` | `ubuntu-latest` |
| `strategy` | `fail-fast: false` (все сервисы собираются даже при ошибке одного) |

**Шаги:**

1. `actions/checkout@v4` (fetch-depth: 0)
2. `pnpm/action-setup@v4` (version: 9)
3. **Login to GitHub Container Registry** (conditional: `push-images == true || push event || pull_request event`)

   ```yaml
   uses: docker/login-action@v3
   with:
     registry: ghcr.io
     username: ${{ github.actor }}
     password: ${{ secrets.GHCR_PAT }}
   ```

   Используется `GHCR_PAT` (а не `GITHUB_TOKEN`) — кросс-репо push работает
   только с PAT.

4. **Set up Docker Buildx** — включение multi-platform build

   ```yaml
   uses: docker/setup-buildx-action@v3
   ```

5. **Prepare Docker Tags** — генерация тегов по типу события

   ```bash
   if [ -n "${{ inputs.tag }}" ]; then
     echo "tags=type=raw,value=${{ inputs.tag }}" >> "$GITHUB_OUTPUT"
   elif [ "${{ github.event_name }}" = "pull_request" ]; then
     PR_NUM="${{ github.event.pull_request.number }}"
     PR_SHA=$(echo "${{ github.event.pull_request.head.sha }}" | cut -c1-7)
     echo "tags=type=raw,value=pr-${PR_NUM}-${PR_SHA}" >> "$GITHUB_OUTPUT"
   elif [ "${{ github.event_name }}" = "push" ]; then
     SHORT_SHA=$(echo "${{ github.sha }}" | cut -c1-7)
     echo "tags<<TAGSEOF
   type=raw,value=develop-${SHORT_SHA}
   type=raw,value=latest
   TAGSEOF"
   else
     # workflow_dispatch fallback
     echo "tags<<TAGSEOF
   type=ref,event=branch
   type=sha,prefix={{branch}}-
   type=raw,value=latest,enable={{is_default_branch}}
   TAGSEOF"
   fi
   ```

   Конвенция тегов:
   - `pr-{N}-{short-sha}` — PR-специфичный (e2e тестирует именно его)
   - `develop-{short-sha}` — post-merge snapshot
   - `latest` — алиас на develop (обновляется при каждом merge в develop)
   - `branch-sha` — для workflow_dispatch бэкфилла

6. **Docker Metadata** — парсинг тегов в формат docker/metadata-action

   ```yaml
   uses: docker/metadata-action@v5
   with:
     images: ghcr.io/${{ github.repository_owner }}/${{ matrix.service }}
     tags: ${{ steps.prep.outputs.tags }}
   ```

7. **Build and Push**

   ```yaml
   uses: docker/build-push-action@v5
   with:
     context: .
     file: ${{ matrix.file }}
     push: ${{ inputs.push-images == true || github.event_name == 'push' || github.event_name == 'pull_request' }}
     tags: ${{ steps.meta.outputs.tags }}
     labels: ${{ steps.meta.outputs.labels }}
     cache-from: type=gha,scope=${{ github.workflow }}-${{ matrix.service }}
     cache-to: type=gha,mode=max
   ```

   Кэширование через GitHub Actions cache (`type=gha`) с max mode
   (все слои кэшируются, не только финальный). Scope включает workflow name,
   чтобы build.yml и dev.yml использовали разные namespace.

### Права

```yaml
permissions:
  contents: read
  packages: write
```

### Переменные окружения

```yaml
env:
  HUSKY: 0
```

### Concurrency

```yaml
concurrency:
  group: atomic-build-${{ github.ref }}
  cancel-in-progress: false
```

---

## release.yml — Release

**Путь:** `.github/workflows/release.yml`

### Триггеры

| Событие | Условие | Описание |
|---------|---------|---------|
| `workflow_run` | `workflows: ["E2E Tests"]`, `types: [completed]` | Запускается после завершения E2E Tests |
| `workflow_dispatch` | — | Ручной запуск через GitHub UI |

### Джобы

#### `release` — Semantic Release

| Параметр | Значение |
|----------|---------|
| `runs-on` | `ubuntu-latest` |

**Шаги:**

1. `actions/checkout@v4` (fetch-depth: 0, persist-credentials: false)

   `persist-credentials: false` — отзывает токен после checkout для безопасности.

2. pnpm setup (аналогично другим workflow)
3. `pnpm install --frozen-lockfile`
4. **Release**

   ```bash
   pnpm exec semantic-release
   ```

   Секрет `RELEASE_PAT` передаётся через `GITHUB_TOKEN` переменную окружения
   (semantic-release использует стандартное имя).

   ```yaml
   env:
     GITHUB_TOKEN: ${{ secrets.RELEASE_PAT }}
   ```

### Права

```yaml
permissions:
  contents: read
  packages: write
```

### Переменные окружения

```yaml
env:
  HUSKY: 0
```

### Concurrency

```yaml
concurrency:
  group: release
  cancel-in-progress: false
```

> **Примечание:** `cancel-in-progress: false` — новый релиз не отменяет
> предыдущий, выполняется параллельно.

---

## Секреты (Secrets)

### Таблица секретов

| Секрет | Используется в | Описание |
|--------|--------------|---------|
| `GHCR_PAT` | `deploy.yml` | Personal Access Token для логина в GHCR |
| `GITHUB_TOKEN` | `build.yml` | Автоматический токен GitHub Actions |
| `RELEASE_PAT` | `release.yml` | PAT с правами на создание release |
| `SSH_HOST` | `deploy.yml` | Hostname сервера для SSH |
| `SSH_USER` | `deploy.yml` | Пользователь для SSH подключения |
| `SSH_PORT` | `deploy.yml` | Порт SSH (по умолчанию 22) |
| `SSH_PRIVATE_KEY` | `deploy.yml` | Приватный SSH ключ |

### Примечание по `GITHUB_TOKEN` vs `GHCR_PAT`

- `GITHUB_TOKEN` — автоматически доступен в каждом workflow, не требует настройки
- `GHCR_PAT` — требуется для логина в GHCR, если используется не стандартный `GITHUB_TOKEN`
- `RELEASE_PAT` — нужен для semantic-release, должен иметь права `repo` scope

---

## Связь с Pull Request Template

Файл `.github/PULL_REQUEST_TEMPLATE.md` определяет структуру PR.
Workflow `dev.yml` (`task-lifecycle-check`) валидирует содержимое PR body
согласно правилам из `TASKS/_WORKFLOW.md` (§2.5) и `docs/VALIDATION.md` (§8).

### Обязательные поля в PR body (согласно task-lifecycle-check)

1. **Непустое тело PR** — §2.5 Step 1
2. **Ссылка на задачу** — формат `Closes #N` или `TASKS/N-slug.md`
3. **Все чекбоксы §2.5 заполнены** — 6 шагов
4. **Все Done Criteria (§8) заполнены** — ни одного `'[ ]'`
5. **Chat-confirm** — упоминание `chat-confirm` / `✅ Chat-Confirm` / `chat confirm`

---

## Деплой окружения

### Логика выбора тега образа

В `deploy.yml`:

```bash
if [ "$ENVIRONMENT" = "dev" ]; then
  tag="latest"
else
  tag="stable"
fi
```

| Окружение | Docker tag |
|-----------|-----------|
| `dev` | `latest` |
| `preprod` / `prod` | `stable` |

### Docker Compose файл

Деплой использует:

```bash
docker compose -f infra/development/docker-compose.yml pull
docker compose -f infra/development/docker-compose.yml up -d --remove-orphans
```

---

## Порядок запуска (production flow)

После раскомментирования заблокированных джобов в `dev.yml`:

```
dev.yml (PR → develop)
  │
  ├─ quality-gate.yml
  │     ├─ lint        (pnpm lint)
  │     └─ build       (pnpm build:sequential)
  │
  ├─ task-lifecycle-check (§2.5)
  │
  └─ e2e.yml (needs: quality-gate)
        ├─ e2e-rest   (pnpm --filter @kvads/e2e-tests test:e2e)
        └─ e2e-gql    (pnpm exec playwright test)

release.yml (after E2E Tests)
  └─ semantic-release
```

> **Текущий статус:** E2E и Deploy джобы закомментированы.
> E2E заблокирован из-за тяжёлого `kvads-local-base` образа.
> Deploy заблокирован до готовности E2E + preprod.
