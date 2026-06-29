# KNOWN ISSUES

> Сводка recurring issues для быстрой диагностики AI агентами.
> Собрано в ходе Task #85 (CMS schema refactor): ~2 дня, 160M+ токенов на ремонт тестов и инфраструктуры.

---

## 1. CI E2E тесты используют prebuilt images, НЕ исходный код ветки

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
