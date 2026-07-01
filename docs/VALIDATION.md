# Validation Checklist

> **Last updated:** 2026-06-17 — добавлены §8 Done Criteria + cross-link на новый §2.5 в CONTRIBUTING.md
>
> **См. также:** [PROJECT.md](./PROJECT.md) · [ARCHITECTURE.md](./ARCHITECTURE.md) · [DEPENDENCIES.md](./DEPENDENCIES.md)

Список шагов валидации, который нужно выполнить **после каждого плана** (refactor / new feature / bugfix), прежде чем считать работу сделанной. Это living document — дополняй, если найдёшь новый обязательный шаг.

---

## TL;DR

```bash
# 0. (один раз) Установка зависимостей
pnpm install

# 1. Линтинг (статический анализ)
pnpm lint

# 2. Генерация (proto + edgeql + gql)
pnpm generate

# 3. Сборка monorepo (по слоям зависимости)
pnpm build:sequential

# 4. Запуск dev-режима
pnpm start:dev

# 5. (Опционально) Docker infra
cd infra/local && docker compose up --build -d
```

---

## 0. Pre-task checklist — начать с чистого дерева

**Зачем:** перед началом работы убедиться, что рабочее дерево чистое.
Если в нём уже есть незакоммиченные правки — это чужие изменения
(другого агента или твои с прошлой задачи), которые могут конфликтовать.

**Команды:**

```bash
# Должен быть пуст (или показывать только файлы, которые ты понимаешь)
git status --porcelain

# Если есть изменения — остановись и разберись:
# - Это мои изменения с прошлой задачи? → закоммить или stash
# - Это сгенерированные файлы? → проверь .gitignore
# - Это чужие изменения? → спроси владельца или stash --include-untracked
```

**Если `git status` показывает изменения:**

1. **Мои правки с прошлой задачи, не закоммиченные** → `git add` + `git commit` в своей ветке
2. **Сгенерированные файлы (build artifacts, .pb.js, .interfaces.ts)** → они должны быть в `.gitignore`, не коммить. Если не покрыты — добавь паттерн в `.gitignore` (см. `CONTRIBUTING.md` → "Золотое правило")
3. **Чужие правки (другого агента)** → `git stash --include-untracked` чтобы убрать в сторону, спросить владельца
4. **Не понимаю откуда файлы** → `git stash --include-untracked` + спроси пользователя

**Verify:**

- `git status --porcelain` пуст (или только те файлы, которые ты явно собираешься коммитить в этой задаче)
- Ты знаешь судьбу каждого файла: коммит / stash / оставить / .gitignore

---

## 1. `pnpm lint` — статический анализ (eslint)

**Зачем первым:** быстро отсекает синтаксические ошибки, неиспользуемые переменные/импорты и нарушения code style до генерации и сборки. Если eslint падает — исправлять позже больнее, потому что ошибка размножится в сгенерированный код.

**Текущее состояние:** после последней зачистки (2026-06-12) во всех workspace-пакетах **0 errors, 0 warnings** с текущими конфигами eslint.

> ⚠️ Если добавляешь новый файл или меняешь существующий — следи, чтобы не появились новые предупреждения.

**Команда:**

```bash
pnpm lint
```

> Запускает eslint параллельно во всех workspace-пакетах. Каждый пакет использует свой `.eslintrc.js`.

**Verify:**

- Команда завершается с exit code 0
- В выводе нет `error` или `warning` (кроме pre-existing, помеченных в известных ошибках)
- Если есть `error` с prettier — запусти `pnpm --filter <pkg> lint -- --fix` или `npx prettier --write <file>`

**Известные ошибки (IGNORE — pre-existing):**

| Пакет | Ошибка | Статус |
| --- | --- | --- |
| apps/frontend/site | `packages not installed` / Astro-generate | ⚠️ Игнорировать — это Astro-проект, его линтинг не влияет на backend |
| libs/proto + все backend-сервисы с Gel | Gel-генерированные `*.interfaces.ts` не проходят prettier | ⚠️ Игнорируется через `ignorePatterns: ['*.interfaces.ts']` в .eslintrc.js каждого пакета |

---

## 2. `pnpm generate` — генерация артефактов

**Зачем вторым:** разделяет ошибки **генерации** от ошибок **компиляции**. Если упадёт здесь — проблема в схемах (`.proto` / `.edgeql` / gql-определениях), а не в нашем TS-коде.

**Что генерирует:**

- **Proto** (`libs/proto/src/source/proto/**/*.proto` → `libs/proto/src/target/**/*.pb.ts` + `.pb.js`)
- **GraphQL types** (через `@graphql-codegen` в `libs/gql/`)
- **EdgeQL / Gel interfaces** (для сервисов с `gel/` схемами: auth, cms, billing, payment, telegram)

**Когда запускать явно:**

- Поменял `.proto` файл
- Поменял Gel-схему (`dbschema/`)
- Поменял GraphQL запросы/мутации в `libs/gql/`
- Хочешь быстро убедиться, что схемы валидны, до полной сборки

**Команда:**

```bash
pnpm generate
```

**Verify:**

- Команда завершается с exit code 0
- Изменённые/новые файлы появились в `libs/proto/src/target/**`
- Если ругается `protoc not found` — установи системно `protobuf-compiler` (например, `apt install protobuf-compiler` на Ubuntu)

---

## 3. `pnpm build:sequential` — сборка monorepo

**Почему sequential, а не parallel:**

`build` (parallel) валит всё разом при первой же ошибке и трудно понять, в каком пакете сломалось. `build:sequential` собирает **по слоям зависимости**:

1. **Слой 1 — базовые либы:** `@kvads/proto` (внутри сам запускает `pnpm run generate` → tsc → `compile:pb:js`), `@kvads/content-parser`
2. **Слой 2 — общие модули:** `logger-module`, `common-module`, `gel-module`, `minio-client-module`, `tgstat-module`, `yandex-kassa-module`, `server` (proto+nest)
3. **Слой 3 — сервисы:** `auth-service`, `cms-service`, `telegram-service` (`billing-service` и `payment-service` пока не включены: `payment-service` имеет pre-existing build issue — см. `PROJECT.md`, `billing-service` в статусе Planned)

Каждый следующий слой зависит от предыдущего. Если упал слой N — проблема в N или его зависимостях.

**Команда:**

```bash
pnpm build:sequential
```

**Verify:**

- Exit code 0
- Нет TS-ошибок вида `error TS2304: Cannot find name 'XXX'` — значит, импорты и типы на месте
- Нет ошибок `Property 'XXX' does not exist on type 'YYY'` — значит, proto/gql регенерация совпадает с использованием
- Все `dist/` папки созданы

**Если упало:**

- Прочитай имя пакета из последней строки (`@kvads/XXX: FAIL`)
- Иди в его `dist/` или в его TS-исходники и исправляй

---

## 4. `pnpm start:dev` — запуск всех dev-серверов

Поднимает **все** сервисы в watch-режиме параллельно. Используется для smoke-test: "запускается ли то, что мы собрали?"

> Если нужен только один сервис (например, при итерации над `auth-service`), используй точечный запуск: `pnpm --filter @kvads/auth-service start:dev`. Это быстрее и лог-чище.

**Команда:**

```bash
pnpm start:dev
```

**Verify — каждый сервис должен:**

- Залогировать что-то вроде `Nest application successfully started` или `🚀 Server listening on http://localhost:XXXX`
- Не падать в crash-loop (постоянно перезапускаться)
- Занять свой порт без `EADDRINUSE`

**Известные ошибки (IGNORE — pre-existing, исправим позже):**

| Сервис | Ошибка | Статус |
| --- | --- | --- |
| Любой сервис с зависимостью `@kvads/novu-module` (auth, cms, billing, payment, telegram) | `NOVU_API_KEY not found` / `NOVU_SECRET_KEY` | ⚠️ Игнорировать — нет ключа в `.env` |
| payment-service | `0x...` ошибка (адрес/контракт) | ⚠️ Игнорировать — нет конфига для локальной сети |

Если эти две появляются — это **нормально**. Любые **другие** ошибки — регрессия, нужно разбираться.

**Как убить:**

```bash
# Найти и убить все dev-серверы
pkill -f "nest start" || pkill -f "ts-node-dev"
```

Или просто `Ctrl+C` в tmux-сессии.

---

## 5. (Опционально) Docker infra — `infra/local`

Поднимает БД, Redis, MinIO и прочие инфраструктурные зависимости в Docker. **Нужно**, если менял:
- Схему БД (`dbschema/`)
- Переменные окружения для инфры
- `docker-compose.yaml`
- Зависимости или workspace-пакеты (см. ⚠️ ниже про base image)

**Команда:**

```bash
cd infra/local
docker compose up --build -d
```

> Файл называется `docker-compose.yaml` (не `.yml`).

**Verify:**

```bash
docker compose ps   # все контейнеры в состоянии "Up" / "healthy"
docker compose logs --tail=50 <service>   # если что-то не стартануло
```

### ⚠️ CRITICAL: Base image `kvads-local-base` не пересобирается автоматически

`docker compose up --build` пересобирает только сервис-уровень (`auth`, `cms`, `telegram`, и т.д.) — они все наследуются от `kvads-local-base:latest` через `FROM kvads-local-base:latest` в своих `Dockerfile.dev`.

**Это значит:**

- ✅ Изменил `docker-compose.yaml` → `up --build` подхватит
- ❌ Добавил новый модуль в `modules/` или обновил `package.json` → **сервисы будут падать с `Cannot find module '@kvads/...'`**
- ❌ Запустил `pnpm install` с новыми deps → **изменения не попадут в base**

**Когда пересобирать base вручную:**

- Добавил/удалил workspace-пакет (например, новый модуль в `modules/`)
- Изменил `package.json` или `pnpm-lock.yaml` в корне
- Изменил `pnpm-workspace.yaml`
- Обновил системные зависимости в `infra/local/base.Dockerfile` (protoc, alpine пакеты)

**Команда пересборки base:**

```bash
# Из КОРНЯ монорепо (не из infra/local!)
docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .
```

> Контекст сборки — корень (`../..` в `base.Dockerfile`), поэтому запускай из `/home/.../asdasdasd/`, не из `infra/local/`.

**После пересборки base — обязательно пересоздать контейнеры:**

```bash
cd infra/local
docker compose down   # остановить старые (они используют старый base)
docker compose up --build -d
```

**Как распознать, что base устарел:**

- `docker compose ps` показывает все контейнеры `Up`, но `docker logs auth` показывает `TS2307: Cannot find module '@kvads/<новый-модуль>'`
- Или: `docker images kvads-local-base` показывает дату сборки **до** твоих последних изменений в `package.json` / `pnpm-lock.yaml`

**Симптом:** `Up` контейнер с 4+ TS-ошибками вида "Cannot find module" → точно base.

### ⚠️ CRITICAL: НЕ путай Dockerfile при сборке base

Частая ошибка агентов (включая Atlas на Task #86, 100M+ токенов впустую):
собирать `kvads-local-base` из **`apps/backend/cms-service/Dockerfile`**. Это
**runner stage** (`FROM node:22.9.0-alpine AS runner`), который делает только
`pnpm install --prod deploy /prod`. В итоговом образе — только prod node_modules,
**pnpm/corepack НЕТ в PATH** → `infra/local/services/*/Dockerfile.dev` падает на
`/bin/sh: pnpm: not found`.

**Правило:**

- ✅ Хочешь собрать base для локального e2e → **`infra/local/base.Dockerfile`**
- ❌ `apps/backend/cms-service/Dockerfile` — это **для `ghcr.io push` (prod-артефакт)**, НЕ для base-образа локального e2e
- ❌ `apps/backend/auth-service/Dockerfile`, `apps/backend/api-gateway/Dockerfile` и т.п. — то же самое, runner-стадии без pnpm

**Проверка перед стартом `pnpm test:e2e:local:teardown`:**

```bash
docker run --rm kvads-local-base:latest which pnpm
# Ожидается: путь к pnpm (например /workspace/node_modules/.bin/pnpm)
# Если "not found" → base собран из неправильного Dockerfile, пересобрать
```

**Если увидел `pnpm: not found` после `docker compose up`:**

```bash
docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .   # ~50–60s
docker compose -f infra/test/docker-compose.yml down -v                     # убить старые контейнеры
pnpm test:e2e:local:teardown                                                # запустить заново
```

См. также: [KNOWN_ISSUES.md §16](./KNOWN_ISSUES.md) ·
[user-context/workarounds/kvads-local-base-build.md](./user-context/workarounds/kvads-local-base-build.md).

---

## 6. (Опционально) Тесты

Когда в плане есть изменения в бизнес-логике — прогоняй тесты пакета, который менялся. Глобальный `pnpm test` для monorepo пока **не стабилен** (не все пакеты настроены на jest).

**Команда (точечно):**

```bash
# Только proto-библиотека
pnpm --filter @kvads/proto test

# Только auth-service
pnpm --filter @kvads/auth-service test

# Конкретный файл
pnpm --filter @kvads/proto test -- path/to/file.spec.ts
```

**Verify:**

- Exit code 0
- Не появились **новые** failing-тесты, которых не было до изменений

---

## 7. Post-task gate — закончить чистым деревом

**Зачем:** после выполнения задачи в рабочей копии НЕ ДОЛЖНО оставаться
незакоммиченных файлов. Иначе следующий агент не понимает что тут твоё,
что чужое, и `git status` обрастает "не моими" файлами, которые на самом
деле ничьи. Это раздражает пользователя (см. `docs/AGENT_RULES.md` → "Правило 6").

**Команды:**

```bash
# 1. Проверить, что дерево чистое
git status --porcelain
# Ожидаемый результат: пустая строка (exit code 0)

# 2. Если не пусто — разобраться:
git status  # увидеть полный список

# 3. Это сгенерированные файлы? Проверить .gitignore
cat .gitignore | grep -E "(dist|node_modules|\.pb\.js|\.interfaces\.ts|__generated__)"

# 4. Это мои правки в задаче? Закоммить
git add <files>
git commit -m "<type>(<scope>): #{N} {title}"

# 5. Это артефакты, которые НЕ ДОЛЖНЫ быть в репо? Stash или удалить
git stash --include-untracked  # если хочешь сохранить
# ИЛИ
rm <file>  # если точно знаешь что мусор

# 6. После коммита — push в свою ветку
git push origin feature/{N}-{slug}
```

**Verify (gate criteria):**

- `git status --porcelain` → пусто
- `git log --oneline -1` → показывает твой последний commit с правильным message
- `git push` → done (если уже не push'нул)
- В финальном отчёте агент ОБЯЗАН перечислить каждый файл, который был
  затронут, и его судьбу: "коммит / stash / .gitignore / оставлен как есть"

**Золотое правило (см. `CONTRIBUTING.md`):**

> Видишь какие-то файлы в `git status`? Они автогенерируются? → в `.gitignore`.
> Видишь свои правки? → коммить. Видишь чужие? → спроси владельца, не трогай.

---

## §8. Done Criteria — когда задача считается завершённой

После прохождения post-task gate (§7) задача может считаться **завершённой** только при выполнении **3 правил** ниже. Это финальный gate перед переходом задачи в `## Done` в `TASKS/INDEX.md`.

**Правило 1 — Workflow зелёный:** `gh pr checks X` показывает `lint-and-build` passed. Если CI упал — STOP. Fix → push → wait CI → resume.

**Правило 2 — User confirms OK:** Sisyphus спрашивает в чате: "Всё готово? Можно мержить?" → пользователь отвечает "да". **Если пользователь не отвечает — STOP**, не мержить. Чат — это human-in-the-loop gate.

**Правило 3 — PR merged → on develop → pull:**
   (a) `gh pr merge --merge --delete-branch` (после явного "да")
   (b) `git checkout develop && git pull --ff-only origin develop`
   (c) **Failure mode:** если PR имеет merge conflicts или CI упал → STOP, информировать пользователя, `git fetch && git rebase origin/develop && git push --force-with-lease`, ждать CI, повторить шаг (a).

Полный цикл задачи: `../CONTRIBUTING.md` → "§2.5. Task Lifecycle".

После успешного завершения всех 3 правил: перевести задачу в `## Done` в `TASKS/INDEX.md` (см. `TASKS/_WORKFLOW.md` trigger #5).

---

## Порядок выполнения — чеклист

| # | Шаг | Команда | Когда пропустить |
| --- | --- | --- | --- |
| 0 | Pre-task | `git status --porcelain` | **Никогда** — это gate |
| 1 | Lint | `pnpm lint` | **Никогда** — если проект линтится, ошибки накапливаются |
| 2 | Generate | `pnpm generate` | Не менял `.proto` / gql / edgeql |
| 3 | Build | `pnpm build:sequential` | **Никогда** — это gate |
| 4 | Start dev | `pnpm start:dev` | Чисто docs-изменения |
| 5 | Docker infra | `cd infra/local && docker compose up --build -d` | Не менял инфру/схемы |
| 6 | Tests (точечно) | `pnpm --filter <pkg> test` | Не менял логику |
| 7 | Post-task gate | `git status --porcelain + git push` | **Никогда** — это gate |
| 8 | Done Criteria | (проверить §8) | **Никогда** — это gate |

---

## Частые ошибки валидации

### "Proto-файлы регенерированы, но TS не видит изменения"

`libs/proto/src/target/auth/*.pb.{ts,js}` генерируется в **две стадии**:

1. `generate:proto` → создаёт `.pb.ts` через `protoc-gen-ts_proto`
2. `compile:pb:js` → создаёт `.pb.js` через `tsc` (нужно для Node.js runtime `require()`)

Если шаг 2 пропущен, `pnpm start:dev` упадёт с `Cannot find module './account.pb.js'`. Всегда проверяй, что `*.pb.js` файлы тоже есть.

### "TS-ошибки `Cannot find module '@kvads/XXX'`"

Значит, не собрался какой-то зависимый пакет. Запусти `pnpm build:sequential` ещё раз и смотри, какой `@kvads/XXX` первый упал — его и собирай в первую очередь.

### "start:dev падает на NOVU_API_KEY"

Игнорируй. Это pre-existing, мы не трогали novu-конфиг.

### "build:sequential прошёл, но start:dev падает"

Чаще всего — `*.pb.js` не сгенерировался. Запусти `pnpm --filter @kvads/proto build` вручную и проверь, что `src/target/auth/*.pb.js` существует.

---

## Итого — минимальный smoke-test

Если времени мало, минимум:

```bash
pnpm lint
pnpm build:sequential
```

Эти два шага **обязательны** всегда. Если проходят — 95% гарантии, что кодовая база в порядке. Остальные шаги — для уверенности.

---
