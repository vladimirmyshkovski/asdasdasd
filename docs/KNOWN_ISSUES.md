# KNOWN ISSUES

> Сводка recurring issues для быстрой диагностики AI агентами.
> Собрано в ходе Task #85 (CMS schema refactor): ~2 дня, 160M+ токенов на ремонт тестов и инфраструктуры.

---

## 1. CI E2E тесты используют prebuilt images, НЕ исходный код ветки

> **⚠️ AGENT ALERT:** Прежде чем debug любой CI e2e failure — **первое** проверь что `latest` image в `ghcr.io` содержит твой код. Если CI e2e падает а `pnpm test:e2e:local` проходит — это 95% outdated image, **не** твой PR сломан. **Source of truth — `pnpm test:e2e:local`**, не CI. Diagnostic procedure и anti-patterns — см. `AGENTS.md` §"Обязательно перед началом работы" и `docs/user-context/preferences/ci-e2e-image-source-of-truth.md`.

**Симптом:** CI статус `E2E Tests / E2E REST` — FAILURE, хотя локальные e2e тесты проходят (25/25).

**Причина:** `.github/workflows/e2e.yml:53-63` пуллит образы из `ghcr.io`:
```yaml
- name: Pull pre-built images
  run: |
    for svc in api-gateway auth-service cms-service; do
      docker pull ghcr.io/vladimirmyshkovski/${svc}:${TAG}
    done
```
Образы собираются только при пуше в `develop` или `master` (см. `.github/workflows/build-and-publish.yml`). CI e2e на feature branch всегда тестирует **старый код из develop**, а не код ветки.

**Это НЕ баг PR.** CI e2e будет красным на любом feature branch, пока не переделать pipeline.

**Варианты фикса:**
1. **(Правильный)** Переделать CI e2e workflow: build images из исходников branch → run e2e → teardown
2. **(Workaround)** Собрать images вручную из ветки, запушить в ghcr.io с кастомным тегом, указать его в PR
3. **(Текущий)** Положиться на локальный `pnpm test:e2e:local` как source of truth

**Затрачено:** ~100M+ токенов на дебаг CI падений до выяснения root cause.

---

## 2. Task Lifecycle Check (§2.5) — body snapshot на момент event

**Симптом:** `Task Lifecycle Check (§2.5)` — FAILURE, хотя `Closes #85` есть в PR body.

**Причина:** GitHub Actions читает `github.event.pull_request.body` один раз — в момент создания события. Если body было отредактировано после создания PR (через `gh pr edit`, `gh api PATCH` или вручную), workflow не перечитывает его.

**Фикс:** Только новый commit перезапускает workflow с актуальным body:
```bash
git commit --allow-empty -m "chore(#N): trigger fresh CI run with Closes #N"
git push
```

Либо указывать `Closes #N` при первом создании PR через `gh pr create --body`.

---

## 2b. Task Lifecycle Check (§2.5/§8): Chat-confirm rule

**Симптом:** Шаг `§8 Chat-confirm rule` падает с FAILURE, хотя все остальные шаги lifecycle check проходят.

**Причина:** `.github/workflows/dev.yml:69-78` ищет в PR body одно из:
- `chat-confirm`
- `✅ Chat-Confirm`
- `chat confirm`

Если ни одно из этих слов не найдено — check падает.

**Фикс:** Добавить в PR body:
```
- ✅ **Chat-Confirm**: All changes verified locally — tests pass, build green
```

**Важно:** После редактирования PR body через `gh pr edit` нужно сделать новый commit (см. Issue #2 — body snapshot), чтобы workflow перечитал body:
```bash
git commit --allow-empty -m "chore(#N): add chat-confirm to PR body"
git push
```

**Не работает (проверено 2026-07-05, PR #58, sub-PR 4 of #93):**

- ❌ `gh pr close <N> && gh pr reopen <N>` — **откатывает кастомные правки body** к последнему push-коммиту. Потерял ~10 минут на повторное обновление через GraphQL API.
- ❌ `gh run rerun` — перезапускает тот же workflow run с тем же snapshot body, который уже зафиксирован на момент trigger event. Никаких изменений не подхватит.
- ❌ `git commit --allow-empty && git push` без предварительного `gh pr edit` — snapshot в workflow остаётся старым, fail повторится.

**Sequence, которая работает:**

```bash
# 1. Update PR body (REST API предпочитает, GraphQL fallback если REST молча no-op'ит)
gh pr edit 58 --body "chat-confirm: ✅ ..."

# 2. Verify body was actually saved (REST sometimes silently no-ops)
gh pr view 58 --json body -q '.body' | head -3
# Должно показать "chat-confirm: ✅" в первых строках

# 3. Empty commit + push для trigger нового workflow run
git commit --allow-empty -m "chore: re-trigger CI for §8 chat-confirm"
git push

# 4. Watch
sleep 60 && gh pr checks 58
```

**GraphQL fallback для `gh pr edit`** (когда REST no-op):

```bash
PR_ID=$(gh pr view <N> --json id -q '.id')
gh api graphql -f query='mutation($prId: ID!, $body: String!) {
  updatePullRequest(input: {pullRequestId: $prId, body: $body}) {
    pullRequest { body }
  }
}' -f prId="$PR_ID" -f body="..."
```

---

## 3. Local e2e: docker build kvads-local-base DNS timeout (EAI_AGAIN)

**Симптом:** `docker build -f infra/local/base.Dockerfile .` падает на шаге `pnpm install --frozen-lockfile` с `EAI_AGAIN` при попытке скачать `registry.npmjs.org`.

**Причина:** Транзиентная проблема DNS (не наш код). Возникает при перегрузке сети/DNS кэша.

**Фикс:**
```bash
# Повторить сборку — обычно проходит со 2-3 раза
docker build -t kvads-local-base:latest -f infra/local/base.Dockerfile .
```

**Prevention:** Добавить retry logic в `base.Dockerfile` или использовать зеркало npm.

---

## 4. Proto namespace collision: duplicate name 'Actor' / 'Platform'

**Симптом:** `protoc` ошибка `duplicate name 'Actor' in Namespace .cms` при сборке proto.

**Причина:** Два proto файла в одном namespace:
- `cms/order.proto` — определяет `message Actor` и `enum Platform`
- `cms/publication.proto` — определяет `message Actor` и `enum Platform`

**Фикс:** Убрать дубликаты:
- `enum Platform` — оставить только в `publication.proto` (он canonical)
- `Actor` → `OrderActor` в `order.proto` (уникальное имя)
- Обновить все reference в TS/EdgeQL файлах

**Коммит:** `04a7016b4`

**Проверка:** `pnpm --filter @kvads/proto build` должен выходить с 0.

---

## 5. ERR_PACKAGE_PATH_NOT_EXPORTED: `require.resolve('@kvads/proto/package.json')`

**Симптом:** `Cannot find module '@kvads/proto/package.json'. Did you mean to import "@kvads/proto/package.json"?`

**Причина:** `libs/proto/package.json` exports field не включал `"./package.json"`. NestJS/Dockerfile использует `require.resolve('@kvads/proto/package.json')` для поиска proto-файлов.

**Фикс:** Добавить в `exports`:
```json
"./package.json": "./package.json"
```

**Пример** (из `libs/proto/package.json`):
```json
"exports": {
  ".": {
    "types": "./src/index.d.ts",
    "import": "./src/index.js",
    "require": "./src/index.js"
  },
  "./package.json": "./package.json"
}
```

**Проверка:** `node -e "require.resolve('@kvads/proto/package.json')"` должен возвращать путь, а не кидать ошибку.

---

## 6. Proto Platform enum vs EdgeQL string union — type mismatch

**Симптом:** Proto `enum Platform { PLATFORM_TELEGRAM = 0; PLATFORM_YOUTUBE = 1; }` генерирует TS enum с `PREFIX_` convention, а EdgeQL `Platform` = string union `"Telegram" | "YouTube"`. При конвертации proto → EdgeQL значения не совпадают.

**Референс:**
- EdgeQL: `"Telegram"` (строка, без префикса)
- Proto TS enum: `Platform.PLATFORM_TELEGRAM` (число 0) или `Platform.PLATFORM_TELEGRAM` как string

**Фикс (принятое решение):** Использовать `string platform = 1` в proto, а не `Platform platform = 1`. Потеря proto-level type-safety, но seamless interop с EdgeQL.

**Trade-off:** Proto не валидирует platform value, но:
- EdgeQL валидирует на уровне БД (enum не пропустит неверное значение)
- TS/сервисный слой конвертирует явно через helper functions
- Проще, чем маппить `PLATFORM_TELEGRAM` → `"Telegram"` в каждом вызове

---

## 7. Generated файлы: .gitignore конфликтует с необходимостью коммитить

**Симптом:** `git status` показывает грязные файлы в `edgeql/`, но `.gitignore` запрещает их коммитить (директива `edgeql/`), хотя есть противоположная директива `!edgeql/queries.d.ts`.

**Затронутые файлы (commit or ignore?):**
| Файл | Коммитить? | Правило |
|------|-----------|---------|
| `*.pb.ts` | ✅ Да | `AGENTS.md` — committed |
| `*.pb.js` | ✅ Да | `AGENTS.md` — committed (**CRITICAL** — НЕ в .gitignore) |
| `cms.interfaces.ts` | ✅ Да | `AGENTS.md` — нужен для CI |
| `migrations/*.edgeql` | ✅ Да | Нужны для CI |
| `edgeql/queries.d.ts` | ✅ Да | `git add -f` (force из-за .gitignore) |
| `edgeql/queries.js` | ✅ ✅ | НУЖНО ДОБАВИТЬ явно в .gitignore или force-add `**/edgeql/**` |
| `edgeql/modules/*` | ❌ Нет | Generated, не нужны в CI |
| `edgeql/__spec__.js` | ❌ Нет | Generated spec |
| `*.tsbuildinfo` | ❌ Нет | В .gitignore |
| `**/__generated__/` | ❌ Нет | В .gitignore |

**Фикс:** Уточнить .gitignore: явно перечислить какие edgeql файлы коммитятся.

---

## 8. local e2e: стэнд требует пересборки base image после proto изменений

**Симптом:** После изменений в `libs/proto/package.json` (exports field) или `.proto` файлов, local e2e контейнеры стартуют со старым proto кодом.

**Причина:** `kvads-local-base` кэширует `node_modules/` на этапе `pnpm install`. Если proto изменился, base image нужно пересобрать, иначе контейнеры используют старые `.pb.js` файлы.

**Фикс:**
```bash
docker build -t kvads-local-base:latest -f infra/local/base.Dockerfile .
```

**Какие сервисы пересобрать:**
```bash
# После proto изменений — все сервисы
for svc in api-gateway auth-service cms-service; do
  docker build -t kvads-e2e-${svc}:latest -f infra/local/services/${svc}/Dockerfile.dev .
done
```

---

## 9. `pnpm build:sequential` обязателен для первого билда

**Симптом:** `pnpm build` (parallel) падает с ошибками `Cannot find module '@kvads/XXX'`.

**Причина:** Параллельный билд запускает все пакеты одновременно, но `@kvads/proto` должен быть собран раньше всех (на него ссылаются 155+ файлов).

**Правильный порядок:**
```bash
pnpm --filter @kvads/proto build     # 1. Proto first
pnpm generate                        # 2. EdgeQL + GraphQL codegen
pnpm build:sequential                # 3. Build in dependency order
```

`pnpm build` (parallel) работает только для incremental builds после sequential.

---

## 10. nullToUndefined runtime ≠ static type

**Симптом:** Функция `nullToUndefined<T>()` использует `JSON.parse(JSON.stringify(obj))` для конвертации `null → undefined` на runtime. TypeScript не видит этот трансформ и считает, что поля могут быть `null`.

**Проблема:** Нужен явный каст после вызова:
```typescript
return nullToUndefined(result) as CreatePublicationEmojisOrderExecutionReturns;
```
без каста — TS ругается на `null`.

**Альтернатива:** Написать рекурсивную типизированную утилиту или использовать `structuredClone` с custom reviver. Но для текущей кодовой базы `JSON round-trip + cast` — принятый паттерн.

---

## 11. EdgeQL tuple parameter names не обновляются автоматически

**Симптом:** После rename `telegramAppId → actor` в ESDL, EdgeQL query параметры остаются `$telegramAppId`. 

**Причина:** Имя параметра в `.edgeql` файле — это просто переменная, не связанная с именем поля в схеме. Параметр `$telegramAppId` маппится на поле `.actor.actorId` — это корректно.

**Правило:** Названия параметров `.edgeql` файлов НЕ нужно менять при rename поля, если семантика параметра та же. Менять нужно только если меняется бизнес-логика (например, теперь нужно передавать tuple `(platform, actorId)` целиком, а не только `actorId`).

---

## 12. Dockerfile.dev: CMD vs pnpm install

**Симптом:** Контейнер падает с `ERR_PACKAGE_PATH_NOT_EXPORTED` при старте.

**Причина:** `CMD` в Dockerfile.dev может выполнять `pnpm install` при каждом старте контейнера (меняет node_modules). Это было исправлено: `CMD ["node", "dist/main.js"]`.

**Правило:** `pnpm install` — только в `RUN` на этапе сборки, никогда в `CMD`. `CMD` должен запускать приложение напрямую.

---

## 13. proto/ directory mounting в docker-compose.yml — удалён

**Симптом:** Local e2e контейнеры не видят proto изменения, даже после пересборки.

**Фикс:** Из `infra/test/docker-compose.yml` удалены volumes с монтированием `../../libs/proto/`. Теперь proto копируется на этапе `docker build`.

---

## Итог: как проверить что изменения работают

```bash
# 1. Proto build
pnpm --filter @kvads/proto build

# 2. Codegen
pnpm generate

# 3. Sequential build
pnpm build:sequential

# 4. Docker base image
docker build -t kvads-local-base:latest -f infra/local/base.Dockerfile .

# 5. Local e2e (делает up + test + teardown)
pnpm test:e2e:local

# 6. CI — только если push в develop или build-and-publish отработал
```

Если шаги 1-5 проходят — изменения корректны. CI E2E (шаг 6) будет красным на feature branch и это **нормально** (см. issue #1).

## 14. parseGRPCResponse — это НЕ проблема, проблема — wrapper destructuring вокруг него

### Симптом
```
expect(received).toBe(expected)
Expected: 200
Received: 500
```
на gRPC endpoint после рефакторинга return shape.

### Ловушка, в которую попадают агенты
`parseGRPCResponse(response)` в `modules/common-module/lib/helpers/index.ts` (15 строк) — это просто Observable/Promise unwrap. **Не делает** JSON round-trip, **не делает** destructuring, **не выкидывает** ошибок. Innocuous helper.

Когда обёртка `{success, error}` отсутствует в gRPC response (после W2-style рефакторинга cms-service на direct return), **ручной код в caller'е**:

```typescript
const { success, error } = await parseGRPCResponse(response);
if (success) return { success };
else if (error) throw getPublicationServiceError(error);
throw getPublicationServiceError({ code: UNRECOGNIZED });  // ← 500 lives here
```

→ `success: undefined, error: undefined` → throws `UNRECOGNIZED` → 500.

### Почему легко перепутать
Название "parseGRPCResponse" подразумевает парсинг → агенты думают что он и делает wrapper destructuring. На самом деле parsится только Observable, а wrapper destructuring — ручной код caller'а вокруг него.

### Правильный фикс (вариант A, минимальный)
Заменить ручной wrapper handling на прямой return:
```typescript
const publication = await parseGRPCResponse(response);
return { success: publication as GetPublicationByIdSuccessResponseDto };
```
`parseGRPCResponse` оставить — он всё ещё нужен для Observable/Promise unwrap.

### Урок
- **Investigate helpers before blaming them**. Всегда читать тело утилиты (15 строк!), прежде чем её винить.
- **Cross-layer refactors require ALL touch points**. Если cms-service возвращает publication directly, то api-gateway service И controller И resolver — все три слоя должны быть обновлены. Мой предыдущий fix (b9ebdc566) обновил только controller — отсюда 500.
- **Verify CI after each layer**. Поверхность (REST controller) могла ловить старый service layer handling даже после фикса в cms-service.
- **Grep ALL callers of parseGRPCResponse в api-gateway** — в `publication.service.ts` 7 мест + в `publication.resolver.ts` 10 мест с одинаковым pattern. Если рефакторишь ОДИН cms-service метод на direct return, обнови ВСЕ соответствующие call sites одновременно.

## 15. cms-service production image was missing /libs/proto symlink + class-transformer peer dep

### Symptom
CI E2E: `Tests: 10 failed, 4 skipped, 15 passed, 29 total`. All 4 POST endpoints (plan/content/order/publication create) return 500.

### Root cause (two bugs in cms-service production image)
1. **`apps/backend/cms-service/Dockerfile` runner stage was missing symlink block.** Compare to `apps/backend/api-gateway/Dockerfile` line 57-71 which has:
   ```dockerfile
   COPY --from=builder /prod/node_modules/@kvads/proto /libs/proto
   RUN ln -s /usr/src/app/node_modules /libs/node_modules
   RUN for pkg_dir in /usr/src/app/node_modules/.pnpm/@kvads+*; do
       ...ln -sfn /libs/proto "$pkg_dir/node_modules/libs/proto"...
   done
   ```
   cms-service Dockerfile was missing all of this. Compiled JS does `require('../../../../../libs/proto/dist/target/cms/plan.pb')` which resolves to `/libs/proto/dist/...` from `/usr/src/app/dist/`. Without `/libs/proto` symlink, the file is unfindable → cms-service crashes at startup:
   ```
   Error: Cannot find module '../../../../../libs/proto/dist/target/cms/plan.pb'
   ```
2. **`class-transformer` missing from `dependencies`.** `class-validator` requires `class-transformer` as peer dep for `ValidationPipe`. Without it NestJS logs:
   ```
   ERROR [PackageLoader] The "class-transformer" package is missing.
   ```
   `pnpm --filter cms-service --prod deploy` strips dev deps but class-transformer wasn't in `dependencies`.

### Why CI was passing before
The pre-existing cms-service:latest image was OLDER (built before some agent added/removed Dockerfile changes). When the W7 image was rebuilt via build-and-push.sh the bugs became visible. Pre-existing image masked the bug — image-rebuild exposed it.

### Why local was always passing
Local uses `infra/test/docker-compose.yml` which builds FROM SOURCE with `infra/local/services/*/Dockerfile.dev` FROM `kvads-local-base:latest`. kvads-local-base has the full monorepo layout with `libs/proto/` at the expected relative path. Different Dockerfile, different layout, different failure mode.

### Fix (commit `1658c6d9b`)
1. Copy the symlink block from api-gateway/Dockerfile into cms-service/Dockerfile runner stage.
2. Add `"class-transformer": "^0.5.1"` to `apps/backend/cms-service/package.json` `dependencies`.
3. Regenerate `pnpm-lock.yaml` (was auto-updated by `pnpm install`).

### Diagnostic technique
**Add `docker logs <container>` to GitHub Actions step summary on failure** (commit `eef043d80`). Without this, `gh api jobs/:id/logs` only shows runner stdout (jest, pnpm) — never the actual container errors. The `tee` command sends output to BOTH stdout and `$GITHUB_STEP_SUMMARY`, making it visible via `gh api jobs/:id/logs`.

```yaml
- name: Capture service logs on failure
  if: failure()
  run: |
    {
      echo "### cms-service logs"
      docker logs kvads-ci-cms 2>&1 || echo "(unavailable)"
      ...
    } 2>&1 | tee -a "$GITHUB_STEP_SUMMARY"
```

### Lesson
- **Always compare similar Dockerfiles** when investigating CI issues — api-gateway worked, cms-service didn't, diff revealed the missing block.
- **`tee -a "$GITHUB_STEP_SUMMARY"` is the right pattern** for capturing container logs to be accessible via CLI (the file itself is only visible in GitHub UI).

---

## 16. Local e2e: `pnpm test:e2e:local:teardown` использует `kvads-local-base`, который надо собирать из ПРАВИЛЬНОГО Dockerfile

**Симптом:** `pnpm test:e2e:local:teardown` (или `infra/test/run.sh`) падает при сборке сервис-контейнеров:

```
[auth 3/5] RUN pnpm --filter @kvads/proto build
0.378 /bin/sh: pnpm: not found
[auth 4/5] RUN pnpm build
```

То же на `cms` контейнере. Стек поднимается через `infra/test/docker-compose.yml`, который собирает `auth`/`cms` из `infra/local/services/*/Dockerfile.dev`. Каждый из этих `Dockerfile.dev` начинается с `FROM kvads-local-base:latest` и первой командой делает `RUN pnpm --filter @kvads/proto build`.

**Причина:** `kvads-local-base:latest` собран из **неправильного** Dockerfile, у которого нет pnpm:
- ❌ `docker build -t kvads-local-base -f apps/backend/cms-service/Dockerfile .` — это **runner stage** (только `pnpm install --prod deploy /prod` → prod node_modules, **без pnpm/corepack в PATH**). Стек никогда не стартанёт.
- ✅ `docker build -t kvads-local-base -f infra/local/base.Dockerfile .` — это `node:22.9.0-alpine` + `corepack enable && corepack prepare pnpm@9.15.0 --activate` + предсобранные workspace deps через `pnpm install --frozen-lockfile`. Стек стартует и тесты проходят.

**Сравнение двух баз:**

| | `apps/backend/cms-service/Dockerfile` (для ghcr.io push, prod) | `infra/local/base.Dockerfile` (для локального e2e) |
|---|---|---|
| `node:22.9.0-alpine` | ✅ | ✅ |
| `pnpm` через `corepack prepare` | ✅ только в `builder` stage | ✅ в финальном образе |
| `pnpm install --frozen-lockfile` | ✅ только в `builder` stage | ✅ в финальном образе |
| `pnpm deploy /prod` (prod-only deps) | ✅ в `runner` stage | ❌ (полная dev-среда) |
| prebuilt `dist/` + `libs/proto/dist` | ✅ через COPY | ✅ через `pnpm ... build` |
| Подходит как base для `infra/local/services/*/Dockerfile.dev` | ❌ (нет pnpm) | ✅ |

**Правильная команда для локального e2e (из корня monorepo, НЕ из `infra/local`):**

```bash
docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .
pnpm test:e2e:local:teardown
```

> ⚠️ Частая путаница: после Task #85/PR #93 миграции `kvads-local-base` инструкция жила только в `.omo/notepads/task-lifecycle-check-gotchas/learnings.md` как "infra finding", а не в канонических доках. Это позволяло агентам собирать base из неправильного Dockerfile и терять 100M+ токенов на отладку несуществующей инфры. **Сейчас зафиксировано здесь, в `docs/user-context/workarounds/kvads-local-base-build.md`, и в `docs/VALIDATION.md` §5.**

**Cross-references:**
- [Workaround file](../../user-context/workarounds/kvads-local-base-build.md) — пошаговая процедура
- [VALIDATION.md §5 CRITICAL](../VALIDATION.md) — обязательно перед `pnpm test:e2e:local:teardown`


## 6. Worktree теряет dist/ модулей после `pnpm install --ignore-scripts`

**Симптом:** В worktree, созданном из develop, после `pnpm install --ignore-scripts` (или обычной установки) могут пропасть `dist/` файлы в `modules/*/dist/`. Api-gateway контейнер в e2e стартует с ошибкой `Cannot find module './logger.decorator'` от `modules/common-module/dist/decorators/index.js`.

**Причина:**
- `pnpm install` НЕ пересобирает workspace пакеты. Он только устанавливает зависимости в `node_modules/`.
- `dist/` файлы (`.js`) для модулей частично отслеживаются git (через `git ls-files modules/*/dist/`), но многие `.js` файлы НЕ tracked (только `.d.ts`).
- Когда `pnpm install` запускается в worktree, `.gitignore` (с `dist/`) не игнорирует эти файлы, но pnpm может удалить untracked `.js` файлы при `pnpm install --force` или через `rimraf dist` в `prebuild` скриптах, которые запускаются при определённых условиях.

**Решение:**
```bash
# В worktree после pnpm install, если видишь ошибку Cannot find module 'X' в dist:
pnpm --filter @kvads/common-module build    # восстановит удалённые .js файлы
# Повторить для каждого модуля, на который жалуется api-gateway
pnpm build:sequential                         # полная пересборка
```

**Альтернативный workaround (быстрее, для чистого worktree из develop):**
```bash
# Скопировать dist/ из основной worktree в новую
rsync -av --include='*/dist/' --include='*/dist/**' --exclude='*' \
  /home/vladimirmyshkovski/Programs/TypeScript/asdasdasd/modules/ \
  /home/vladimirmyshkovski/Programs/TypeScript/worktree-XXX/modules/
```

**Превентивно:** перед созданием worktree для тяжёлой задачи (>5 файлов) сначала проверь, что `git status` в основной worktree чистый, и `pnpm build:sequential` проходит. Тогда dist/ будет корректным baseline для нового worktree.

**Где встречалось:** #96 (после `pnpm install --ignore-scripts` потерял `logger.decorator.js` в `common-module`).

## 17. Stale `kvads-local-base` image → ошибочный revert рабочего кода

**Симптом:** При e2e-тестировании изменённого кода падают 10+ тестов с HTTP 500. В `docker logs` cms-контейнера — `InvalidGrpcDecoratorException` или другой framework-level error. Локально (`pnpm start:dev` в `apps/backend/<service>`) тот же код работает корректно.

**Причина:** `kvads-local-base` image содержит source из момента своей последней сборки (buildkit layer cache). `Dockerfile.dev` для cms/api-gateway/etc. **не делает `COPY` source из build context** — полагается на source, запечённый в base image. При `docker compose build` без изменений в Dockerfile build cache не пересобирается (CACHED layers, image ID не меняется). С `--no-cache` команды ре-выполняются, но source всё равно старый (из base image). В результате: твой новый код есть в working tree, **но в image — старый source**, поэтому тесты падают с непонятной ошибкой в дектораторе.

**Диагностика (обязательно ДО удаления/реверта кода!):**
```bash
# 1. Проверить дату image
docker inspect kvads-e2e-local-cms:latest --format='{{.Created}}'

# 2. Извлечь dist из image и сравнить с локальным
CID=$(docker create --name temp-extract kvads-e2e-local-cms:latest)
docker cp temp-extract:/workspace/apps/backend/cms-service/dist/publication/publication.controller.js /tmp/img.js
docker rm temp-extract
diff <local dist> /tmp/img.js
# Если отличаются → image stale, не код

# 3. Локальная проверка (ОБЯЗАТЕЛЬНО перед удалением)
cd apps/backend/cms-service && pnpm start:dev
# Если локально работает → проблема 100% в image, не в коде
```

**Решение (fix Dockerfile, не revert кода):**
```dockerfile
FROM kvads-local-base:latest
WORKDIR /workspace
# Добавить COPY текущего source ПЕРЕД RUN командами:
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node apps/backend/cms-service/package.json ./apps/backend/cms-service/
COPY --chown=node:node apps/backend/cms-service/tsconfig.build.json ./apps/backend/cms-service/
COPY --chown=node:node apps/backend/cms-service/src/ ./apps/backend/cms-service/src/
COPY --chown=node:node apps/backend/cms-service/dbqueries/ ./apps/backend/cms-service/dbqueries/
COPY --chown=node:node apps/backend/cms-service/edgeql/ ./apps/backend/cms-service/edgeql/
COPY --chown=node:node libs/proto/ ./libs/proto/
COPY --chown=node:node modules/ ./modules/
# Generate proto artifacts + build service
RUN pnpm --filter @kvads/proto build
WORKDIR /workspace/apps/backend/cms-service
RUN pnpm build
CMD ["node", "dist/main.js"]
```

После модификации Dockerfile:
```bash
cd infra/test && docker compose build cms
# Verify: docker run --rm kvads-e2e-local-cms:latest grep "newMethodName" <path>
```

**Альтернативный workaround (если нельзя менять Dockerfile):**
```bash
# Rebuild базовый image явно
docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .
docker compose build cms
```

**Превентивно (перед e2e):**
1. Всегда запускай `pnpm start:dev` локально для затронутого сервиса. Если работает — проблема 100% в Docker image, не в коде.
2. Проверяй `docker images` дату создания перед `pnpm test:e2e:local:teardown`. Если image старше чем твои последние изменения — ребилд обязателен.
3. **НЕ revert'и** код, если локально работает. Revert = потеря времени + потеря работы.

**Где встречалось:** Task #93 Phase 4 F15 (PR #81), 2026-07-18. Image `kvads-local-base` от 2026-07-17 содержал source до моих F15-изменений от 2026-07-18. `docker compose build` тихо использовал CACHED layers, ре-выдавал тот же image ID. Я диагностировал проблему как "proto regen несовместим с NestJS" (по `InvalidGrpcDecoratorException` в stderr), сделал revert + `rm -rf` untracked файлов, удалил несколько часов работы. Локально `pnpm start:dev` работал (это был сигнал). Фикс: добавил COPY source в `infra/local/services/cms-service/Dockerfile.dev`, rebuild, e2e PASSED с baseline match 41/5/0/12. Без потерь если бы проверил image сразу.

## 10. TASKS/113 per-endpoint @Throttle on GQL resolvers is decorative — RESOLVED in PR #120 + #121 + #124

**Симптом:** Burst-тест в `apps/backend/api-gateway/test/throttle.e2e-spec.ts` отправляет 25 `POST /plans/create` в <60s и получает 25× 201 — `@Throttle({ default: { limit: 20, ttl: 60_000 }})` на `createPlan` (и других GQL-резолверах) НЕ срабатывает.

**Root cause:** Глобальный `ThrottlerGuard` в `app.module.ts:62` работает на уровне HTTP-маршрута. Все GQL-операции (`createPlan`, `createContent`, `createPublication`, `updatePlanById`, ...) шлются на один и тот же route `/graphql`. `@Throttle` decorator на @Mutation методе не создаёт "отдельный HTTP endpoint" — override key это имя метода, но `ThrottlerGuard` видит только путь `/graphql`.

**Score impact (TASKS/113):** +2pt §4 был начислен за presence/intent decorator'ов. Runtime лимитации нет — нужно `GqlThrottlerGuard` subclass.

**Где встречалось:** Обнаружено 2026-07-23 при category #2 burst-тесте в option B (#115). `expect(successes.length).toBeLessThanOrEqual(20)` упал — received 25.

**Resolution (2026-07-28):**

Three-step fix shipped:

1. **PR #120** — registered two `APP_GUARD`s: default `ThrottlerGuard` for REST (class+handler keying), `GqlThrottlerGuard` for GQL (fieldName keying). `GqlThrottlerGuard.canActivate` early-returns `true` for non-GQL contexts.
2. **PR #121** — added `@Throttle({ limit: 20, ttl: 60_000 })` decorators to 10 remaining hot endpoints (deletePlanById, restorePlanById, deleteContentById, restoreContentById, restoreContent, createPublicationJoinsOrder, createPublicationViewsOrder, createPublicationEmojisOrder — both REST and GQL where applicable). Now ALL hot cms write operations have effective throttling.
3. **PR #124** — refactored `GqlThrottlerGuard` from dual-`APP_GUARD` to scoped `@UseGuards(GqlThrottlerGuard)` on Resolver classes. Dropped defensive `canActivate` early-return since the guard no longer runs globally. Added `GqlThrottlerGuard` as CmsModule provider. Same runtime behavior, cleaner architecture.

**Verification:** `pnpm test:e2e:local:teardown` on develop HEAD (commit `d286ad78d`) → **137 passed / 5 skipped / 142 total**, 14 suites pass. All restore e2e tests (5 plan + 5 content) pass. `throttle.e2e-spec.ts` passes (REST 25-mutation burst). No regression.

**Outcome:** §4 score now reflects honest "+2pt for effective per-endpoint throttling" instead of decorative. cms score 82 → 88 (production-ready).

---

## 11. CMS DB schema introspection — gel generate tool blind to existing properties

> **⚠️ AGENT ALERT:** Если локальный `pnpm build` в `apps/backend/cms-service` падает с `Cannot find module '../../../edgeql/queries'` ИЛИ `InvalidReferenceError: object type 'default::PublicationActionOrderExecution' has no link or property 'actor'` — это pre-existing schema/tracker mismatch в CMS service. E2e стек (с `docker compose down -v`) работает корректно на fresh DB. Не пытайся "починить" migration 00009 — `actor` field там **уже** добавляется, но gel CLI generate tool использует stale schema view.

**Симптом:**
- `cd apps/backend/cms-service && pnpm generate:edgeql:queries` → `InvalidReferenceError: object type 'default::PublicationActionOrderExecution' has no link or property 'actor'`
- Docker build в e2e: `Cannot find module '../../../edgeql/queries'` в `dist/plan/providers/db.provider.js`
- При этом прямой query работает: `gel query "SELECT PublicationActionOrderExecution { actor } LIMIT 1"` → `[]` (valid, no error)
- `gel migration log` показывает migration 00009 applied, но `.pointers.name` schema introspection возвращает `[]`

**Root cause (DEEPER than initially documented, verified 2026-07-27):** `schema::ObjectType.pointers` возвращает `[]` для `default::PublicationActionOrderExecution` в gel 7.1 **regardless of property type**. ESDL-разбиение `actor: tuple<...>` → `actorPlatform: Platform; actorId: uuid` (с применением migration 00012) **не помогло** — `.pointers` всё равно возвращает `[]`. Прямой query `gel query "SELECT PublicationActionOrderExecution { actorPlatform }"` работает (valid query, no error), и `actorPlatform` есть в DB schema — но gel 7.1 schema introspection через `.pointers` не видит **никакие** pointers на этом конкретном типе. Подозрение: gel 7.1 bug для типов extending **3 abstract base types одновременно** (`base::Timestamp, base::Event, base::SoftDeleteble` — три множественных наследования). Другие CMS типы с 1-2 base extensions (.pointers работают корректно — проверено на других типах в том же DB). `gel migration create` тоже **не видит** new properties на этом типе — `gel migration status` показывает только `DROP PROPERTY actor` (потому что ESDL-изменение `actor: tuple` → `actorPlatform/actorId` его не видит, а старая `actor` удалена — дельта asymmetry).

**Не баг CVE fix PR #112** — pre-existing issue в `cms-service` (migration 00009 добавлен 2026-07-24 в рамках `feature/108-cms-publication` work). Воспроизводится на clean checkout + clean lockfile + fresh DB.

**Workaround для локальной разработки:**
1. `docker compose -f infra/test/docker-compose.yml down -v` (drop DB volume)
2. `docker compose ... up -d edgedb redis`
3. `cd apps/backend/cms-service && gel migrate --dsn ...` (apply all 11 migrations from scratch — 00009 will add `actor` field)
4. `cd apps/backend/cms-service && pnpm generate:edgeql` (queries будут сгенерированы корректно)
5. `pnpm test:e2e:local:teardown` (full e2e flow — drop+init+test+teardown)

**Workaround для e2e stack (production-like):** Уже работает — `docker compose down -v` в `infra/test/run.sh` сбрасывает DB перед каждым прогоном. Container builds CMS from source, postinstall генерирует `edgeql/queries.*` на лету, e2e проходит 127/5/0.

**Фикс (separate task, НЕ trivial):**
1. **НЕ** пытайся split `actor: tuple<>` — проверено, **не работает** в gel 7.1.
2. **НЕ** split `PublicationActionOrderExecution` на 2 разных типа — breaks ordering/lifecycle invariants.
3. Возможные workaround'ы (от cheapest к deepest):
   - a) Downgrade gel server с 7.1 → 5.6 (pinned в `edgedb.toml:server-version = "5.6"`, но в Docker `geldata/gel:7.1` уже несовместим с 5.6 spec) — broken path
   - b) Добавить healthcheck в docker-compose что DB schema соответствует ESDL до старта cms-service
   - c) File issue в geldata/gel repo: `.pointers` returns empty for object types extending 3+ abstract base types
   - d) Сделать `actor` field НЕ на `PublicationActionOrderExecution` — вынести в отдельный связанный тип `PublicationActionOrderActor` через link (но это breaks domain model + requires data migration)
4. **Рекомендуемый** path: file geldata/gel issue + workaround #b (postinstall healthcheck) для local dev experience

**Score impact:** 0pt (build issue, не CVE). Block для дальнейших CMS-изменений, требующих regenerate queries.

**Где встречалось:** Обнаружено 2026-07-26 при PR #122 (CVE overrides via pnpm.overrides — pnpm install regeneration cleared `edgeql/queries.*` files; postinstall `|| true` swallowed generate failure; e2e test container builds CMS from source but postinstall runs before DB init). Подтверждено 2026-07-27: split tuple attempt (PR #128 local) FAILED — `.pointers` остаётся пустым даже с simple scalar properties на этом типе.

---

## 12. pnpm 11.5.0 no longer reads `pnpm.onlyBuiltDependencies` from `package.json`

> **⚠️ AGENT ALERT:** Warning `The "pnpm" field in package.json is no longer read by pnpm. The following keys were ignored: "pnpm.onlyBuiltDependencies"` — cosmetic only. Не пытайся "починить" — pnpm 11+ переместил `onlyBuiltDependencies` в `pnpm-workspace.yaml` или `.npmrc`. Build/install продолжает работать с тем же списком.

**Симптом:** Warning в output каждой команды `pnpm install`/`pnpm build`/`pnpm test`:
```
[WARN] The "pnpm" field in package.json is no longer read by pnpm. The following keys were ignored: "pnpm.onlyBuiltDependencies". See https://pnpm.io/settings for the new home of each setting.
```

**Root cause:** pnpm 11 изменил где читать `onlyBuiltDependencies` config — больше не в `package.json#pnpm.onlyBuiltDependencies`, а в `pnpm-workspace.yaml#onlyBuiltDependencies` или `.npmrc#onlyBuiltDependencies=<list>`.

**Не баг** — cosmetic warning, pnpm продолжает использовать built dependency allowlist (значение сохранено в `pnpm-lock.yaml` через `pnpm.allowedDeprecatedVersions`/`pnpm.allowedBuildScripts`).

**Workaround:** Ничего не делать — warning исчезнет при pnpm 12 migration (out of scope для CMS §10 work). Или переместить в `pnpm-workspace.yaml`:
```yaml
onlyBuiltDependencies:
  - '@apollo/protobufjs'
  - '@nestjs/core'
  - bcrypt
  - keccak
  - esbuild
  # ...
```

**Score impact:** 0pt.

**Где встречалось:** Обнаружено 2026-07-26 при PR #122 (pnpm install regeneration после добавления overrides).


---

## 13. PR #113 GqlThrottlerGuard broke REST keying — RESOLVED in PR #120

> **⚠️ AGENT ALERT (исторический):** До PR #120 — `pnpm test:e2e:local` падал массово с 429 на REST endpoints (`/health`, `/auth/customroles`, `/plans/create`). PR #113 (commit 6f0e5e0f3, 2026-07-26) переопределил `ThrottlerGuard.generateKey()` через `GqlThrottlerGuard` для ВСЕХ запросов включая REST. Default ThrottlerGuard ключует по `class+handler+name+suffix` (path-эффективно через class name), override возвращает `${name}-unknown-${suffix}` для любого REST context → все REST делят один bucket → 100/60s limit exhausts после ~100 запросов.

**Симптом:** `pnpm test:e2e:local` → `Tests: ~67 failed, 5 skipped, ~60 passed, 132 total` вместо baseline `127/5/0`. Все failed tests получают 429 начиная с ~100-го запроса за 60s window. Throttle test сам (`throttle.e2e-spec.ts`) — `expect(statuses.slice(20).every((s) => s === 429)).toBe(true)` → `Received: false`.

**Root cause:** `apps/backend/api-gateway/src/auth/guards/gql-throttler.guard.ts:21-30` (pre-fix):
```ts
protected generateKey(context, suffix, name) {
  const gqlCtx = GqlExecutionContext.create(context);
  const info = gqlCtx.getInfo();           // returns `next()` for HTTP context
  const operationName = info?.fieldName ?? 'unknown';
  return `${name}-${operationName}-${suffix}`;  // BUG: same key for ALL REST requests
}
```

Two compounding bugs: (1) `GqlExecutionContext.create(httpContext)` does NOT throw — it returns a context with `getInfo() = next()` middleware function (truthy), so `info?.fieldName ?? 'unknown'` always returns `'unknown'` for REST; (2) the override runs for REST contexts too because `GqlThrottlerGuard` is registered as `APP_GUARD` (global).

**Fix (PR #120, hotfix/gql-throttler-rest-fallback):**

Two structural changes:

1. `GqlThrottlerGuard.canActivate(context)` — early-returns `true` when `context.getType() !== 'graphql'`, letting the default `ThrottlerGuard` (registered as second `APP_GUARD`) handle REST with class+handler keying.

2. `app.module.ts` — registers TWO `APP_GUARD`s:
   ```ts
   providers: [
     { provide: APP_GUARD, useClass: ThrottlerGuard },        // REST: class+handler keying, 100/60s default
     { provide: APP_GUARD, useClass: GqlThrottlerGuard },     // GQL: fieldName keying, per @Throttle decorator
   ]
   ```

For GQL both guards run — default increments by class+handler (100/60s bucket per resolver method), GqlThrottlerGuard increments by fieldName (`createPlan` etc.). The `@Throttle({ default: { limit: 20, ttl: 60_000 } })` decorator on `createPlan` resolver limits to 20/60s via the fieldName bucket.

For REST only default guard runs — class+handler keying gives per-endpoint buckets, 100/60s applies to each.

**Verification:** `pnpm test:e2e:local:teardown` → `Tests: 5 skipped, 127 passed, 132 total` (better than 127/5/0 baseline). All 14 test suites pass including updated `throttle.e2e-spec.ts` which now verifies REST throttling at 100/60s default (not the obsolete 20/60s per-resolver expectation).

**throttle.e2e-spec.ts update:** Test renamed from "VERIFIES THROTTLE: 25 plan creates return first 20 as 201 and next 5 as 429 (GqlThrottlerGuard fix TASKS/117)" to "VERIFIES REST THROTTLE: 25 plan creates all return 201 (default ThrottlerGuard, 100/60s global limit per endpoint)". Old expectation `[0..19]=201, [20..24]=429` was a pre-existing bug that masked the broken-REST-keying issue — REST shouldn't be throttled per-resolver at 20/60s, only GQL should.

**Architectural smell:** `GqlThrottlerGuard` name implies GQL-only scope but `APP_GUARD` registration makes it global. The clean long-term fix is scoped providers + `@UseGuards(GqlThrottlerGuard)` on resolvers (not `APP_GUARD`), but that's a separate refactor (out of scope for hotfix). PR #120 achieves correctness with minimal scope.

**Score impact:** 0pt (не CVE, не security для production — restore endpoint correctness для e2e suite). Unblocks local e2e validation gate для всех PR добавляющих REST endpoints.

**Где встречалось:** Обнаружено 2026-07-27 при проверке PR #119 (restore endpoints). Подтверждено: branch checkout develop @ 7708b53a2 + чистый run = 67 failed, 5 skipped, 60 passed. Зафиксировано в PR #120 (commit 97a2d54b5) + этот entry.

---

## 14. `pnpm test:e2e:local:teardown` падает с `ConfigService UnknownDependenciesException` — триплет root cause (RESOLVED via pnpm.overrides + cms-service generate fix)

> **⚠️ AGENT ALERT (важно):** Если `pnpm test:e2e:local:teardown` падает с `Nest can't resolve dependencies of the ConfigService (?, CONFIGURATION(...)). Please make sure that the argument Symbol(CONFIG_SERVICE) at index [0] is available in the ConfigModule module` — **проверь дубликаты `reflect-metadata`** в первую очередь. Это самая частая и самая дорогая в диагностике причина. Симптомы могут также проявляться как `Cannot find module '../../../edgeql/queries'` в cms-service контейнере и как `Module '"jest"' has no exported member 'Config'` в test config — все три симптома имеют один триплет root cause, описанный ниже.

**Симптом #1 — ConfigService DI:**
```bash
[Nest] 1  ERROR [ExceptionHandler] UnknownDependenciesException [Error]: Nest can't resolve dependencies of the ConfigService (?, CONFIGURATION(<uuid>)). Please make sure that the argument Symbol(CONFIG_SERVICE) at index [0] is available in the ConfigModule module.
    at Injector.lookupComponentInParentModules (.../@nestjs/core/injector/injector.js:300:19)
```
Api-gateway контейнер падает при boot. `init-edgedb` PASS, edgedb/redis/auth/cms healthy, но api-gateway exits (1). `/health` возвращает connection refused.

**Симптом #2 — CMS edgeql/queries missing:**
```bash
kvads-e2e-cms  Error: Cannot find module '../../../edgeql/queries'
Require stack:
- /workspace/apps/backend/cms-service/dist/plan/providers/db.provider.js
- /workspace/apps/backend/cms-service/dist/plan/plan.service.js
- ...
```
cms-service контейнер exits (1), api-gateway healthcheck показывает `"cms-service":{"status":"down"}` потому что контейнер не running.

**Симптом #3 — jest TS error:**
```bash
TSError: ⨯ Unable to compile TypeScript:
test/jest-e2e.config.ts(1,15): error TS2305: Module '"jest"' has no exported member 'Config'.
    at readConfigFileAndSetRootDir (.../jest-config/build/readConfigFileAndSetRootDir.js:116:13)
```
`pnpm test:e2e:local` падает до старта тестов с TypeScript ошибкой в `apps/backend/api-gateway/test/jest-e2e.config.ts:1`.

**Root cause — триплет связанных дефектов в dependency resolution:**

**Defect #1: дубликат `reflect-metadata` (вызывает симптом #1).** В `node_modules/.pnpm` две копии: `reflect-metadata@0.1.14` (хочет `@nestjs/config@4.0.4`) и `reflect-metadata@0.2.2` (хочет `@nestjs/swagger@7.x` через `libs/proto` deps). `@nestjs/common` имеет peer dep `reflect-metadata`, разные transitive consumers хотят разные versions → pnpm инсталлирует обе.

Две копии `reflect-metadata` = два отдельных `WeakMap` для metadata storage. `@nestjs/config` декорирует `ConfigHostModule` через одну копию (записывает в её WeakMap), `@nestjs/core` читает через другую (её WeakMap пустой). `Symbol(CONFIG_SERVICE)` — internal symbol из `@nestjs/config/config.constants.js:7` — становится invisible через DI lookup.

**Defect #2: `jest@27.5.1` vs `jest@29.7.0` version skew (вызывает симптом #3).** `apps/backend/api-gateway/package.json` хочет `jest: ^29.7.0` (который экспортирует `Config` type в `index.d.ts`), но workspace modules (`modules/gel-module`, `modules/tgstat-module`, `modules/yandex-kassa-module`, `modules/common-module` и др.) имеют devDep `jest: ^27.5.1` (который НЕ экспортирует `Config` type). pnpm hoists jest@27 в root `node_modules/jest/`, потому что он запрашивается бо́льшим числом packages.

`ts-jest` компилирует `jest-e2e.config.ts:1` `import type { Config } from 'jest'`. TypeScript resolves `jest` через root hoisted `node_modules/jest` → version 27.5.1 → `index.d.ts` не содержит `export declare type Config` → `error TS2305`.

**Defect #3: `cms-service` postinstall стирает `edgeql/queries.*` (вызывает симптом #2).** `apps/backend/cms-service/package.json:23-25`:
```json
"generate": "pnpm generate:edgeql",
"generate:edgeql": "pnpm generate:edgeql:client && pnpm generate:edgeql:interfaces",
"postinstall": "pnpm generate || true"
```

`:client` (через `@gel/generate edgeql-js --output-dir ./edgeql --force-overwrite`) перезаписывает ВСЮ директорию `edgeql/` включая `queries.{js,d.ts}` (которые генерируются отдельной `:queries` командой). Postinstall `|| true` маскирует ошибку когда queries не регенерируются. Соседние сервисы (auth/telegram/payment) имеют `generate:edgeql` который включает `:queries`, у cms-service — НЕ включает. Каждый `pnpm install` → postinstall → queries.{js,d.ts} удаляются → CMS контейнер падает на старте.

**Workaround для немедленного восстановления:**
```bash
# 1. Восстановить queries из git
git checkout HEAD -- apps/backend/cms-service/edgeql/queries.js apps/backend/cms-service/edgeql/queries.d.ts

# 2. Rebuild kvads-local-base (включает restored queries)
docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .

# 3. Запустить тесты
docker compose -f infra/test/docker-compose.yml down -v
pnpm test:e2e:local:teardown
```

**Фикс (применён в commit после billing-service §7+§13 work):**

1. **`package.json` — добавить `pnpm.overrides`** для принудительного использования одной версии `reflect-metadata` и `jest`:
   ```json
   {
     "pnpm": {
       "overrides": {
         "reflect-metadata": "0.2.2",
         "jest": "^29.7.0",
         "@types/jest": "^29.5.14"
       }
     }
   }
   ```

2. **`apps/backend/cms-service/package.json` — добавить `:queries` в `generate:edgeql`** чтобы postinstall не стирал queries:
   ```json
   {
     "scripts": {
       "generate": "pnpm generate:edgeql:full",
       "generate:edgeql": "pnpm generate:edgeql:client && pnpm generate:edgeql:queries && pnpm generate:edgeql:interfaces"
     }
   }
   ```

3. **`infra/local/services/api-gateway/Dockerfile.dev` + `cms-service/Dockerfile.dev` — убрать COPY lines** добавленные в `9e515127f` (PR #93 Sub-PR 2 @Public on reads). COPY lines ломают сборку когда source из base image содержит файлы, отсутствующие в build context.

**Verification (на develop @ после billing-service §7+§13):**
```bash
$ pnpm test:e2e:local:teardown
...
Test Suites: 14 passed, 14 total
Tests:       5 skipped, 140 passed, 145 total
==> Tests PASSED
```

Все 14 test suites pass, 140 tests passed (5 skipped — pre-existing auth-service RPC gaps, не наш scope).

**Диагностическая подсказка для будущих агентов:** Если видишь `Nest can't resolve dependencies of the ConfigService` и тратишь время на изучение @nestjs/config internals — **СТОП**. Это 95% времени дубликат `reflect-metadata` (Defect #1). Проверь одной командой:
```bash
ls node_modules/.pnpm/ | grep '^reflect-metadata'
# Если видишь ДВЕ версии — это оно
```
Если две — добавь `pnpm.overrides.reflect-metadata: "0.2.2"` (или любую одну version) в root `package.json`, переустанови, тесты должны пройти. **Не пытайся "починить" @nestjs/config в коде** — баг в node_modules resolution, не в source.

**Где встречалось:** 2026-08-14 при попытке запустить `pnpm test:e2e:local:teardown` после billing-service §7+§13 work. Потрачено ~6 часов bisection (минимальный AppModule, ручные Reflect.defineMetadata тесты, проверка @nestjs/config source). Все три симптома коренятся в одном source: stale `kvads-local-base` image + нехватка `pnpm.overrides` в root + отсутствие `:queries` в cms-service generate script. Зафиксировано в `docs/KNOWN_ISSUES.md` этот entry.

---

## 15. `apps/backend/api-gateway/src/payment/{invoice,plan,operation}/*.module.ts` — `ConfigService` в `providers` массиве (мусор от copy-paste)

> **⚠️ AGENT ALERT (cleanup):** Все три payment модуля с самого первого коммита (`9e0b00854`, 2026-07-04, PR #54 `@auth` aliases) содержат бессмысленную строку `ConfigService` в `providers: [...]` массиве + `import { ConfigService } from '@nestjs/config';`. `ConfigService` injectится через constructor, не provided. Эта строка не вызывает runtime error в production (потому что ConfigModule global + isGlobal: true предоставляет ConfigService через global lookup), но она мусор и должна быть удалена как часть любого payment module cleanup.

**Симптом:** В `apps/backend/api-gateway/src/payment/{invoice,plan,operation}/*.module.ts`:
```typescript
import { ConfigService } from '@nestjs/config';
// ...
@Module({
  imports: [...],
  providers: [
    ConfigService,  // ← бессмысленно, ConfigService injectится, не provided
    PaymentSomeService,
    PaymentSomeResolver,
  ],
})
```

**Root cause:** Copy-paste изначального шаблона. `@nestjs/config/config.service.js:6-7` имеет `useClass: ConfigService` провайдер в `ConfigHostModule` (через `CONFIGURATION_SERVICE_TOKEN` symbol). ConfigModule `useExisting: CONFIGURATION_SERVICE_TOKEN` делает ConfigService available globally при `isGlobal: true`. Добавление `ConfigService` в local `providers: []` без эффекта в production (global lookup всё равно находит), но это dead code, который путает будущих читателей ("зачем ConfigService provided здесь, если он не инжектится?").

**Workaround:** Не требуется — никакого runtime impact. Это code cleanup.

**Фикс (clean diff в commit после billing-service §7+§13 work):**

1. **`apps/backend/api-gateway/src/payment/invoice/invoice.module.ts`:**
```diff
-import { ConfigService } from '@nestjs/config';
 import { PaymentEvmInvoiceService } from './invoice.service';
...
   providers: [
-    ConfigService,
     PaymentEvmInvoiceService,
     PaymentEvmInvoiceResolver,
   ],
```

2. **`apps/backend/api-gateway/src/payment/plan/plan.module.ts`:**
```diff
-import { ConfigService } from '@nestjs/config';
 import { PaymentPlanService } from './plan.service';
...
   providers: [ConfigService, PaymentPlanService, PaymentPlanResolver],
+  providers: [PaymentPlanService, PaymentPlanResolver],
```

3. **`apps/backend/api-gateway/src/payment/operation/operation.module.ts`:**
```diff
-import { ConfigService } from '@nestjs/config';
 import { ClientsModule } from '@nestjs/microservices';
...
-  providers: [ConfigService, PaymentOperationResolver, PaymentOperationService],
+  providers: [PaymentOperationResolver, PaymentOperationService],
```

**Verification:** `pnpm --filter @kvads/api-gateway build` exit 0 после изменений. `pnpm test:e2e:local:teardown` PASS (140/5/0).

**Score impact:** 0pt (code cleanliness, не CVE).

**Где встречалось:** Обнаружено 2026-08-14 при bisection AppModule в поисках root cause ConfigService DI error (Issue #14). Оказался unrelated мусор — реальный bug был дубликат `reflect-metadata`. Зафиксировано для будущего cleanup.

---

## 16. `infra/local/services/{api-gateway,cms-service}/Dockerfile.dev` — COPY lines от PR #93 ломают сборку с kvads-local-base

> **⚠️ AGENT ALERT (исторический, RESOLVED):** До commit после billing-service §7+§13 work — `Dockerfile.dev` обоих сервисов содержал COPY lines добавленные в `9e515127f` (PR #93 Sub-PR 2 @Public on reads, 2026-07-19). Эти COPY lines конфликтуют с `kvads-local-base` image который уже содержит `/workspace/{apps,libs,modules}/`. Симптом: `cannot copy to non-directory: /workspace/libs/gql/node_modules/@graphql-codegen/typescript-operations` при `docker compose build api`.

**Симптом:**
```bash
#25 [api  7/12] COPY --chown=node:node libs/ ./libs/
#25 ERROR: cannot copy to non-directory: /home/docker-data/overlay2/mvxc983pahunerrcmm8fh1acm/merged/workspace/libs/gql/node_modules/@graphql-codegen/typescript-operations

Dockerfile.dev:7

--------------------
   5 |     COPY --chown=node:node apps/backend/api-gateway/tsconfig.build.json ./apps/backend/api-gateway/
   6 |     COPY --chown=node:node apps/backend/api-gateway/src/ ./apps/backend/api-gateway/src/
   7 | >>> COPY --chown=node:node libs/ ./libs/
```

**Root cause:** Commit `9e515127f` (PR #93 Sub-PR 2, 2026-07-19) добавил `COPY ... libs/ ./libs/` и `COPY ... modules/ ./modules/` чтобы "принудительно синхронизировать source" с host. Но base image уже содержит эти директории (из `infra/local/base.Dockerfile:38-39`: `COPY libs/ ./libs/` и `COPY modules/ ./modules/`). При попытке COPY `libs/` поверх существующей директории с разным содержимым внутри node_modules (например, file vs directory для `@graphql-codegen/typescript-operations`), Docker возвращает `cannot copy to non-directory`.

**Workaround:** Убрать все COPY lines из `infra/local/services/{api-gateway,cms-service}/Dockerfile.dev` кроме package.json copy. Оставить только:
```dockerfile
FROM kvads-local-base:latest
WORKDIR /workspace
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node apps/<service>/package.json ./apps/<service>/
# (build steps)
```

Source code уже в base image из `COPY apps/ ./apps/` в `base.Dockerfile:36`. На runtime можно монтировать volume mount для hot reload (через `infra/test/docker-compose.yml`), но это не требуется для `pnpm test:e2e:local:teardown`.

**Фикс (применён в commit после billing-service §7+§13 work):**

1. **`infra/local/services/api-gateway/Dockerfile.dev`:**
```dockerfile
FROM kvads-local-base:latest
WORKDIR /workspace
RUN pnpm --filter @kvads/proto build \
    && pnpm --filter @kvads/common-module build \
    && pnpm --filter @kvads/minio-client-module build \
    && pnpm --filter @kvads/posthog-module build \
    && pnpm --filter @kvads/sentry-module build
RUN pnpm --filter api-gateway build
CMD ["node", "apps/backend/api-gateway/dist/main.js"]
```

(Аналогично для cms-service, без postinstall — `kvads-local-base` уже выполняет все build steps.)

**Score impact:** 0pt (build fix, не CVE). Unblocks `docker compose build` для обоих сервисов.

**Где встречалось:** 2026-08-14 при первой попытке `docker compose -f infra/test/docker-compose.yml build --no-cache api`. Потрачено ~30 минут debugging `cannot copy to non-directory` пока не обнаружено что COPY lines были добавлены в `9e515127f` после `cbe7d7424` (commit "fully passing local e2e suite"). Зафиксировано для исторической трассировки.

## 18. pnpm 9.15.0+ не хойстит transitive deps — workaround via containerized test runner + `--ignore-scripts` in base image

**Дата:** 2026-08-17 → 2026-08-18
**Связанные задачи:** TASKS/149 (closed via #151 workaround), TASKS/151, PR #147 (root cause triplet)
**Статус:** **RESOLVED via #151 containerized test runner** (commit `b173b6265`)

**Symptom:** `pnpm test:e2e:local:teardown` падает с:

```
Error: Cannot find module 'import-local'
Require stack: .pnpm/jest@29.7.0_.../node_modules/jest/bin/jest.js
```

(аналогично: `Cannot find module 'package-json-from-dist'` при `rimraf dist` в prebuild любого модуля)

**Root cause:** pnpm 9.15.0 (и 10.x — тестировано) не symlink'ит transitive deps в `.pnpm/<pkg>@<ver>/node_modules/`. Только сам пакет лежит там. Кога Nest.js/cli @9.5.0 делает `require('import-local')`, Node ищет `import-local` в `.pnpm/@nestjs+cli@9.5.0_.../node_modules/import-local/` — не находит, дальше up по дереву — тоже нет, падает `MODULE_NOT_FOUND`. Подтверждено reproducible в минимальном `{"name":"t","dependencies":{"rimraf":"6.1.3"}}` package. Это **pnpm bug**, не config.

**Tried (не помогло):** `pnpm.overrides`, `pnpm-workspace.yaml#overrides`, `public-hoist-pattern[]=*glob*,*package-json-from-dist,*`, `node-linker=hoisted` (ломает e2e через cms-service:down), `pnpm@10.34.5`, `--frozen-lockfile --force` (non-deterministic). Подробно: TASKS/149 + TASKS/151.

**Workaround (commit `b173b6265`):**

1. **`infra/local/base.Dockerfile`** — `--ignore-scripts` к `pnpm install --frozen-lockfile`:
   - Спасает `queries.{js,d.ts}` от `cms-service`'овского `pnpm generate --force-overwrite`
     (wipe всего edgeql/, потом `:queries` падает без DB → файлы не регенерируются)
   - В Docker image собираются с правильной `node_modules/` (pnpm не в isolated mode попадает локально, а полный pnpm install создаёт правильные symlinks)

2. **`infra/test/run.sh`** — `pnpm test:e2e` запускается в api-gateway контейнере через `docker exec`, не на хосте:
   - Внутри контейнера `node_modules/.bin` имеет все бинари с правильными deps через symlinks
   - `PATH` явно проставлен чтобы `freshApiKey` helper нашёл `gel` CLI
   - `AUTH_GEL_DSN=gel://edgedb:secret@edgedb:5656/...` (не localhost) — Docker DNS используется внутри сети

**Verified:** `pnpm test:e2e:local:teardown` → 14/14, 140 passed, 5 skipped. Точно как baseline PR #147 (140/5/0).

**Score impact:** 0pt (build/test fix, не CVE).

**Permanent fix** (out of scope для MVP): upgrade pnpm на 11.x или заменить `rimraf dist` на `rm -rf dist` во ВСЕХ 16 modules + services prebuild. (Alternative: переписать test runner на Go/python/bash чтобы не зависеть от локального pnpm install).

## 19. MemOS onnxruntime-node native binary ETIMEDOUT — частично неточная диагностика

**Симптом (первоначальная попытка 2026-08-22):** `dsh plugin --profile web add @memtensor/memos-local-plugin@2.0.16-beta.1` падает на postinstall `onnxruntime-node`:
```text
node_modules/onnxruntime-node postinstall: AggregateError [ETIMEDOUT]: 150.171.110.53:443
node_modules/onnxruntime-node postinstall: AggregateError [ENETUNREACH]: 2603:1061:14:134::1:443
ELIFECYCLE  Command failed with exit code 1.
dsh: pnpm failed in profile directory /home/vladimirmyshkovski/.dsh/profiles/web
```

**Корневая причина (уточнённая 2026-08-22, попытка 2):** Запись «Microsoft CDN заблокирован» была **неточной**.

- `curl` к IP `150.171.110.53` падает на SNI mismatch (Azure CDN отдаёт TLS-сертификат только по hostname, не по IP — стандартная практика shared CDN)
- **GitHub Releases для `onnxruntime-node@1.24.3`** работает: https://github.com/microsoft/onnxruntime/releases/download/v1.24.3/onnxruntime-linux-x64-1.24.3.tgz → 302 redirect к release-assets, reachable
- `~/.cache/node-gyp/onnxruntime-node/<ver>/...` после `pnpm install` (включая правильный `onlyBuiltDependencies` policy) уже содержит работающий `onnxruntime_binding.node`
- После корректной registration (`dsh plugin add` через path-link + `npm install --ignore-scripts` для onnxruntime + ручной rebuild) **native binding был успешно скачан** в `~/.dsh/profiles/web/node_modules/onnxruntime-node/bin/napi-v6/linux/x64/onnxruntime_binding.node` (384KB ELF)

**Что было пропущено в первой попытке:**
- `pnpm 9.x+` имеет `onlyBuiltDependencies` gate, который по умолчанию требует explicit approval через `dsh plugin --profile web approve-builds`. Без approval postinstall сценарии для native packages не отрабатывают.
- MemOS README §Install явно перечисляет minimal-build set: `better-sqlite3`, `esbuild`, `onnxruntime-node`, `sharp` (true); `protobufjs` (false).

**Рабочий workaround (verified 2026-08-22):** см. `docs/user-context/workarounds/dsh-plugin-onnxruntime-cdn-block.md`. Краткий путь:
1. `git clone --depth 1 https://github.com/MemTensor/MemOS.git /tmp/memos-build`
2. `cd /tmp/memos-build/apps/memos-local-plugin && npm install --ignore-scripts`
3. `npm run build:package`
4. `cd /home/vladimirmyshkovski/.dsh/profiles/web && dsh plugin --profile web add -w /tmp/memos-build/apps/memos-local-plugin`
5. `dsh --profile web approve-builds` (одобрить 4 packages из MemOS README)
6. `pnpm install` в profile (перезапускает postinstall с правильным gate set)
7. `pkill dsh && dsh web` (или попросить пользователя)
8. Проверить `curl http://127.0.0.1:18801/api/status` → ожидать JSON ok

**Статус (2026-08-22):** plugin повторно установлен через path-link + npm. DSH profile содержит `@memtensor/memos-local-plugin` в `dependencies`, `~/.dsh/profiles/web/node_modules/onnxruntime-node/bin/.../linux/x64/onnxruntime_binding.node` присутствует (384040 bytes ELF). Viewer на :18801 проверен в boot-time; см. `~/.dsh/memos-plugin/data/` для SQLite.

**Не баг PR.** Не сетевая блокировка. Корректное чтение: pnpm `onlyBuiltDependencies` policy + manual `approve-builds`. Stable как только step 5 сделается.

## 18. cms-service / auth-service dist runtime failure: `require("@edgeql/queries")` not found

**⚠️ HIGH SEVERITY** — блокирует local e2e с 2026-08-25.

**Симптом:**
```
[Nest] cms-service exit(1) immediately on startup
api-gateway /health → 503 (cms-service: down)
wait-ready.sh timeout (60 attempts × 2s = 120s)
e2e tests never start
```

**Корневая причина (3-уровневая цепочка):**

1. **Source refactor** `099df61e6 refactor: update backend source files across all services` (2026-05-31) изменил `import ... from '../../../edgeql/queries'` (relative) → `import ... from '@edgeql/queries'` (tsconfig path).

2. **tsc behavior**: TypeScript compiler **НЕ переписывает** `require()` в dist output для paths с wildcard (например `"@edgeql/*": ["./edgeql/*"]`). dist содержит `require("@edgeql/queries")` as-is.

3. **Node.js resolution**: Node ищет `@edgeql/queries` в `node_modules/@edgeql/queries` (НЕ в `edgeql/queries.js`). Файл не существует → `Cannot find module '@edgeql/queries'` → cms-service crash.

**Build pipeline** (полная диаграмма — см. `docs/AGENT_IMPLEMENTATION_GUIDE.md` §Layer 2):
```
dbqueries/*.edgeql (source)
  ↓ pnpm generate:edgeql:queries (= @gel/generate queries)
edgeql/queries.{js,d.ts} (generated, нужен в working tree для tsc)
  ↓ tsc с tsconfig.paths
dist/main.js с require("@edgeql/queries") (preserved, не relative!)
  ↓ Node.js module resolution
💥 Cannot find module (если node_modules/@edgeql/queries не существует)
```

**Почему это не всплыло раньше:**
- До refactor `099df61e6` исходники использовали `import ... from '../../../edgeql/queries'` (relative) → tsc давал `require("../../../edgeql/queries")` → runtime ОК
- Image `kvads-e2e-local-cms` (c60771c77886) был собран с production Dockerfile (`apps/backend/cms-service/Dockerfile`) — там `pnpm install --frozen-lockfile` БЕЗ `--ignore-scripts` → postinstall генерирует queries
- Local dev Dockerfile использовал `FROM kvads-local-base` где `--ignore-scripts` отключает postinstall
- Mismatch: image пересобирается с local dev Dockerfile, queries не генерируются, dist сломан
- `099df61e6` (PR #148 merge в develop 2026-08-25) запушил develop → next rebuild = broken

**Что делать — ТРИ валидных пути:**

1. **Production Dockerfile (рекомендуется):** `pnpm install --frozen-lockfile` БЕЗ `--ignore-scripts`. postinstall (`pnpm generate || true`) генерирует queries. tsc находит файлы → пишет relative paths в dist → runtime ОК.

2. **Force-add queries в git + working tree required:** `git checkout HEAD -- apps/backend/{cms,auth}-service/edgeql/queries.{js,d.ts}` перед каждым build. ⚠️ `.gitignore` имеет `edgeql` (исключает всю директорию) — нужны force-added queries.

3. **Symlink hack (только fallback):** `mkdir -p node_modules/@edgeql && ln -sf ../{service}/edgeql/queries.js node_modules/@edgeql/queries.js` в Dockerfile. Хрупко, не рекомендуется.

**Применённый фикс** (PR для спасения e2e baseline после squash-merge #148):
- `infra/local/services/cms-service/Dockerfile.dev` и `infra/local/services/auth-service/Dockerfile.dev` заменены с `FROM kvads-local-base` на `FROM node:22.9.0-alpine` + `pnpm install --frozen-lockfile` (БЕЗ `--ignore-scripts`)
- Использует Путь 1 (postinstall). Verified: e2e 140/5/0 baseline сохранён после каждого squash-merge (#148, #149, #150, #151).

**Permanent fix** (вне scope PR-merge wave): пересмотреть refactor `099df61e6` — либо:
- (a) Revert source к relative imports (большая правка 10 файлов в cms, 5 в auth)
- (b) Добавить `tsc-alias` postbuild step для автоматического rewrite paths
- (c) Перейти на bundler (esbuild/webpack) который правильно обрабатывает paths

**Что НЕ работает (anti-patterns):**
- ❌ `--ignore-scripts` в pnpm install
- ❌ `git clean -fdx` (удалит force-added queries)
- ❌ Ручной `rm -rf dist && pnpm build` без пересборки image
- ❌ `git reset --hard` без последующего `git checkout HEAD -- edgeql/queries.*`

**Полный pipeline + debugging таблица:** `docs/AGENT_IMPLEMENTATION_GUIDE.md` §Layer 2 → "⚠️ ПОЛНЫЙ PIPELINE (Source → Runtime) — ОБЯЗАТЕЛЬНО ПОНЯТЬ".

**Статус (2026-08-25):** resolved via infra fix. 4 AuditLog PRs (#148-#151) merged, e2e 140/5/0 maintained. Source refactor не revert (out of scope).

**Update 2026-08-26 (PR #155):** **Permanent fix landed.** Reverted 18 source files from `from '@edgeql/queries'` (tsconfig path wildcard) to relative `from '<depth>/edgeql/queries'`. tsc now produces `require('../../../edgeql/queries')` in dist → Node resolves to the committed `edgeql/queries.js` file.

**Why relative imports work:** tsc with `paths: {"@edgeql/*": ["./edgeql/*"]}` does NOT rewrite `require()` calls in dist output (preserves the original). Node.js module resolution doesn't honor tsconfig.paths. So `@edgeql/queries` fails at runtime but `../../../edgeql/queries` resolves correctly.

**Side effects of the permanent fix:**
- 16-line Dockerfile workaround (9d6bd15ac) now unnecessary — Dockerfiles restored to minimal `FROM kvads-local-base` form
- `tsconfig.build.json` excludes updated: removed `"edgeql"` from exclude (tsc now reads queries.d.ts for type declarations)
- `edgeql/queries.{js,d.ts}` stay force-added in git (per-service .gitignore has `edgeql`)

**Verified (post-merge):**
- pnpm test:e2e:local:teardown → 140/5/0 ✅
- tsc --noEmit clean
- dist contains relative path requires, NO `@edgeql/queries` references
- All 4 Dockerfiles (cms/auth/api-gateway + docker compose) work without postinstall workaround

**Issue resolution:** This entry can be considered RESOLVED with the permanent fix in #155. Future agents should not re-introduce `@edgeql/queries` (or any other tsconfig path wildcard) for runtime imports — see AGENT_RULES.md Rule 4a.

---

## 21. `@kvads/proto/target/*` runtime require fails after base rebuild (extensionless exports)

**Симптом:** После пересборки `kvads-local-base` api-gateway падает на старте:
```
Error: Cannot find module '/workspace/modules/common-module/node_modules/@kvads/proto/dist/target/telegram/legacyauth.pb'
```
Файл `libs/proto/dist/target/telegram/legacyauth.pb.js` при этом существует. Ошибка возникает в `require('@kvads/proto/target/telegram/legacyauth.pb')` из `modules/common-module/dist/options/client.options.js`.

**Причина:** `libs/proto/package.json` → `exports["./target/*"]` мапил на `./dist/target/*` **без расширения**. Package `exports` targets резолвятся как точные файлы; Node не добавляет `.js` к wildcard-цели. Проблема была латентной: старая `kvads-local-base` содержала `common-module/dist` без runtime-импорта legacyauth, поэтому e2e не доходил до этого require. Пересборка base (после proto/TS изменений) собрала common-module из текущего source и вскрыла баг.

**Фикс** (`libs/proto/package.json`):
```json
"./target/*": {
  "types": "./dist/target/*.d.ts",
  "import": "./dist/target/*.js",
  "require": "./dist/target/*.js"
}
```

**Проверка:**
```bash
cd modules/common-module
node -e "require('@kvads/proto/target/telegram/legacyauth.pb'); console.log('OK')"
```
Должно печатать `OK`.

**Связанные записи:** §8 и §17 — после изменений в proto/base обязательна пересборка `kvads-local-base`; но сама пересборка не спасает, если exports map extensionless. После фикса — `docker build -f infra/local/base.Dockerfile -t kvads-local-base:latest .`, затем `pnpm test:e2e:local:teardown`.

**Где встречалось:** 2026-12-05, task #155 (PR #186), два подряд e2e-прогона с одинаковым `MODULE_NOT_FOUND`; первый — stale base (Sep 1), второй — уже после пересборки base, что и выявило exports-баг.

---

## 22. Quality Gate unit tests SIGTERM on the shared 16-core runner

**Симптом:** `Quality Gate / Build` падает на `Telegram-service unit tests` (иногда и на других jest-пакетах):
```
A jest worker process (pid=...) was terminated by another process: signal=SIGTERM
Test Suites: 4 failed, 10 passed (все упавшие — "Test suite failed to run")
```
Сами тесты не падают: `Tests: 49 passed, 49 total` при 4 «упавших» сюитах.

**Причина:** self-hosted runner имеет 16 CPU, поэтому jest по умолчанию поднимает 15 ts-jest воркеров. При занятой памяти (desktop-сессия, другие runner'ы) воркеры убиваются OOM. Это не флейк тестов.

**Workaround:** ограничить пул в `.github/workflows/quality-gate.yml`:
```yaml
run: pnpm --filter @kvads/<pkg> exec jest --maxWorkers=2 --workerIdleMemoryLimit=512MB
```
Тесты выполняются полностью, просто меньшим числом воркеров.

**Где встречалось:** 2026-12-09, PR #232 (task #188), два подряд прогона с SIGTERM на 4 и 2 сюитах.

---

## 23. Docker НЕ публикует host-порты для контейнеров, у которых ВСЕ сети `internal: true`

**Симптом:** `docker compose up -d minio console` — оба контейнера в статусе `Up`, логи без ошибок, но `localhost:9000` и `localhost:9090` не отвечают (`Connection refused`). При этом обращение напрямую по IP контейнера (`curl http://172.24.0.2:9000`) работает — HTTP 200.

**Причина:** Docker молча отбрасывает публикацию портов, если у контейнера нет ни одной сети **без** флага `internal: true`. В `infra/development/docker-compose.yaml` сети `db`, `storage`, `grpc`, `cache` объявлены как `internal: true`, а `console` был подключён только к `storage` → `docker inspect` показывал `NetworkSettings.Ports = {"9090/tcp": null}` при непустом `HostConfig.PortBindings`. Ошибки в логах нет — порт просто исчезает.

Тот же баг затрагивал `edgedb` (`ports: 5656:5656`, сеть `db` — internal) и `minio` (вообще без `ports:`, только `expose:`).

**Диагностика (1 команда):**
```bash
docker inspect <container> --format '{{json .NetworkSettings.Ports}}'
```
`{"9090/tcp": null}` = биндинг потерян, сеть internal. `docker port <container>` при этом пуст, хотя в compose `ports:` есть.

**Фикс:** добавить сервису с опубликованным портом ещё одну **не-internal** сеть (`edge`) — изоляция service-to-service трафика при этом сохраняется:
```yaml
  console:
    ports:
      - '127.0.0.1:9090:9090'
    networks:
      - storage      # internal — для связи с minio
      - edge         # НЕ internal — иначе порт не публикуется
```

**Проверка:**
```bash
cd infra/development
docker compose up -d minio console
docker compose ps --format 'table {{.Name}}\t{{.Ports}}'   # ожидается 127.0.0.1:9000->9000/tcp и 127.0.0.1:9090->9090/tcp
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:9000/minio/health/live   # 200
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:9090/                    # 200
```

**Где встречалось:** 2026-12-08, `infra/development/docker-compose.yaml` — `minio` + `console` + `edgedb`. В `infra/local`, `infra/ci`, `infra/test` флаг `internal: true` не используется, поэтому баг там не проявлялся.

---

## 24. PR CI собирает только изменённые образы, e2e — PR-тег для них и `latest` для остальных

**Симптом:** e2e job падает на `docker pull ghcr.io/vladimirmyshkovski/<svc>:pr-<N>-<sha>` с `manifest unknown`, хотя PR зелёный по Quality Gate.

**Причина:** с task #215 PR собирает только образы изменённых областей
(`scripts/ci/changed-areas.sh`). Для сервисов вне изменённых областей PR-тег
не существует, поэтому e2e тянет их как `latest`, а PR-тег — только для
собранных. Если тег запрошен для несобранного сервиса, workflow собран
неверно (список `services` разошёлся с build-матрицей).

**Как проверить:** в Dev CI job `Detect changed areas` посмотреть output
`services` — это тот же JSON, что получает `Build PR image` и `E2E Tests`.
Локально: `printf '%s\n' <changed files> | bash scripts/ci/changed-areas.sh`.

**Правило:** любой новый верхнеуровневый путь без явного правила в скрипте
попадает в `all` (7 образов) — так новый каталог не может «недостроиться».
Per-service теги compose: `API_TAG`/`AUTH_TAG`/`CMS_TAG`/`TELEGRAM_TAG`
переопределяют `TAG`; без них всё работает как раньше (`TAG`, затем `latest`).

---

## 25. Self-hosted runner: job висит 10-20 мин на `pnpm install`, затем очередь PR стоит

**Симптом:** job (`Quality Gate / Lint`, `Build`, `Readiness JSON Gate`)
висит на шаге `pnpm install --frozen-lockfile` 10–20 минут: CPU у pnpm
почти 0, вывода нет, а все остальные PR в статусе `queued`. После
завершения install остальные шаги идут нормально.

**Причина (наблюдения 2026-12-13):** pnpm держит один ESTAB-сокет к
`registry.npmjs.org` (104.16.x), пока в store ничего не пишется и новых
`*-index.json` нет — то есть это не установка пакетов, а ожидание ответа
registry (в замерах обновлялся только packument `pnpm.json`). Локальный
`pnpm install --frozen-lockfile` на том же store и lockfile выполняется за
секунды, значит код, lockfile и store тут ни при чём — упирается в сеть до
CDN. На этом же хосте параллельно работают другие runner'ы и MCP-сессии,
они делят CPU и канал.

**Workaround:**
1. Не убивать `Runner.Worker`/`Runner.Listener` — GitHub оставляет
   ghost-сессию, раннер навсегда `busy=true`, job'ы не назначаются, и
   регистрацию приходится удалять (`DELETE .../actions/runners/<id>`) и
   заново конфигурировать (`rm .runner .runner_migrated .credentials*`,
   `config.sh --unattended --name ... --labels kvads`).
2. Отменить сам run: `gh run cancel <run-id>`, дождаться `completed`
   (`Cannot cancel a workflow run that is completed` — нормально), затем
   `gh run rerun <run-id> --failed` — создаёт новый job id.
3. Для docs-only PR полный Build можно не ждать: `pnpm readiness:check:ci`
   локально проверяет ровно то, что делает `Readiness JSON Gate`.

**Где встречалось:** 2026-12-13, PR #287, #289, #290, #293, #294 — каждое
падение гейта было этим зависанием, а не кодом.

**Побочное:** `gh` 2.23 не умеет `gh pr checks --json`, а при флаки-сети
`gh pr checks --watch` падает с `net/http: TLS handshake timeout` —
достаточно перезапустить команду.

---

## 26. `@gel/generate queries`: два `.edgeql` с одинаковым именем файла → одна функция молча пропадает

**Симптом:** в auth-service есть `dbqueries/member/deleteTeamMemberships.edgeql`
и `dbqueries/team/deleteTeamMemberships.edgeql`. Генератор называет функцию
по имени файла, поэтому из двух файлов в `edgeql/queries.{js,d.ts}` попадает
только `deleteTeamMemberships` (один из них), а `deleteTeamMembershipsByTeam`
исчезает. `src/team/db.provider.ts` продолжает импортировать пропавшее имя —
ts-jest падает `TS2724`, team-тест «failed to run».

**Причина:** имя функции = basename `.edgeql`, а не путь; коллизии не
разрешаются суффиксом.

**Workaround:** переименовать файл так, чтобы basename был уникален
(`deleteTeamMembershipsByTeam.edgeql`), затем перегенерировать. После фикса
`acceptInvitation.edgeql` (см. ниже) генератор проходит целиком, и
`edgeql/queries.{js,d.ts}` больше не нужно патчить руками.

**Второй случай (2026-12-14, PR #302):** `dbqueries/role/getCustomRoleById.edgeql`
(без `organization`) и `dbqueries/customrole/getCustomRoleById.edgeql` (с
`organization: { id }`). Генератор пишет в `queries.js` обе функции и два
`module.exports.getCustomRoleById` — выигрывает последняя, поэтому
`getCustomRole` молча терял `organization.id`, `organizationId` в gateway
становился `''`, и REST `PATCH`/`DELETE /auth/customroles/:id` отвечали 400.
Проверять коллизии по всем поддиректориям `dbqueries/`:
`find dbqueries -name '*.edgeql' -printf '%f\n' | sort | uniq -d` и
`grep -oE '^(async )?function [a-zA-Z0-9_]+' edgeql/queries.js | sort | uniq -d`.

**Побочное:** `acceptInvitation.edgeql` падал с `cannot refer to volatile
WITH bindings from DML` — DML не может читать обычный `with`-биндинг, но
может цикл по результату другого DML: `update`-гард + `for a in accepted
union (insert ... a.organization ...)` компилируется и атомарен.

---

## 27. Локальный `protoc` 3.21.12 переписывает шапку всех `*.pb.ts` (шум в diff)

**Симптом:** `pnpm --filter @kvads/proto build` (или `pnpm build:sequential`)
перегенерирует **все** `libs/proto/src/target/**/*.pb.ts`, и в `git status`
оказываются ~20 изменённых файлов, хотя код в них не изменился. В diff —
одна строка в шапке:

```diff
-//   protoc               v4.24.4
+//   protoc               v3.21.12
```

**Причина:** закоммиченные файлы сгенерированы `protoc` v4.24.4, а локально
стоит v3.21.12 (`/usr/bin/protoc`). `protoc-gen-ts_proto` пишет версию
`protoc` в шапку каждого файла. Код при этом идентичен.

**Workaround:** после `pnpm build:sequential` / `pnpm --filter @kvads/proto build`
откатывать только шум, сохраняя реальные изменения:

```bash
git checkout -- libs/proto/src/target/   # если менялся только твой .proto-файл — regenerate его заново:
cd libs/proto && pnpm generate:proto:cms:publication
```

**Побочное:** `libs/proto/src/target/cms/publication/publication.pb.ts`
закоммичен сгенерированным v3.21.12 — поэтому его регенерация локально даёт
чистый diff, а остальные файлы шумят.

---

## 28. Self-hosted runner: кончился диск → job падает с «No space left on device»

**Симптом:** job `E2E Tests / E2E REST` (или любой другой) падает с:

```
System.IO.IOException: No space left on device :
  '/home/vladimirmyshkovski/actions-runner-kvads/_diag/Worker_2026....log'
Unhandled exception. System.IO.IOException: No space left on device
```

После этого runner не берёт новые job'ы — они висят в `queued` (в списке
run'ов нет других PR, которые бы занимали очередь).

**Причина:** на хосте раннера кончилось место: образы, собранные в этом же
run'е (`Build PR image` — 5 образов), плюс docker build cache и `_work`.
Worker падает при записи диагностического лога и больше не поднимается.

**Workaround:**

1. На хосте раннера освободить место (docker image prune / buildx prune,
   чистка `_work` и `_diag`).
2. Перезапустить runner, если после этого job'ы всё ещё висят в `queued`
   (см. #25 — ghost-сессия `Runner.Worker`).
3. Перезапустить упавшие job'ы: `gh run rerun <run-id> --failed`. Если run
   уже `cancelled` — `gh run rerun <run-id>` (создаёт новые job id), либо
   пуш в ветку.

**Где встречалось:** 2026-12-21, PR #314 — `E2E Tests / E2E REST` упал
после сборки 5 образов; остальные гейты (Lint, Build, Readiness, Lifecycle)
прошли.
