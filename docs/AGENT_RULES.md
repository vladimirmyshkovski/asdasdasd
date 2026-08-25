# AGENT_RULES.md

Детальные правила для AI-агентов. Содержит расширенные правила, которые были вынесены из `AGENTS.md` в процессе её сокращения. Для быстрого старта см. `AGENTS.md`.

## Last Updated
2026-06-17 - Atlas

---

## Правило 1: Читай документацию ПЕРЕД началом работы

### Если ты работаешь с сервисом или библиотекой:

**Где искать документацию:**
```
docs/
├── services/           # Backend сервисы
│   ├── AUTH.md         # auth-service
│   ├── CMS.md          # cms-service
│   ├── TELEGRAM.md     # telegram-service
│   └── PAYMENT.md      # payment-service
├── libs/               # Библиотеки
│   ├── GQL.md          # @kvads/gql
│   ├── PROTO.md        # @kvads/proto
│   └── COMMON.md      # @kvads/common-module
├── frontend/           # Frontend apps
│   ├── APP.md          # @kvads/app
│   ├── PUBLICATIONS.md # @kvads/publications
│   └── SITE.md         # @kvads/site
├── PROJECT.md          # Общий overview
├── APPS.md             # Все приложения
└── DATABASE.md         # Схема БД
```

**Как проверять:**
```
1. Перед задачей: "Я работаю с [сервис/библиотека]. Есть ли docs/[category]/[name].md?"
2. Если файл существует и не пустой → прочитать полностью
3. Если файл пустой или отсутствует → документировать в процессе
```

---

## Правило 2: Обновляй документацию ПОСЛЕ завершения работы

### После завершения задачи над сервисом/библиотекой:

**Что должно быть обновлено:**
- Структура файлов (если изменилась)
- API endpoints (если добавились/изменились)
- Dependencies (если добавились)
- Модули и их назначение
- любые architectural decisions

**Формат обновления:**
```markdown
## Last Updated
[YEAR-MO-DA] - [Ваши initials]

## Changes
- [Что изменилось]
```

---

## Правило 3: Если документация противоречит коду

**Приоритет:** Код > Документация

```
1. Если в процессе работы видишь расхождение с документацией
2. Обнови документацию according to actual implementation
3. Это нормально - документация должна отражать реальность
```

---

## Правило 4: Минимальный workflow для любой задачи

```
1. Определи сервис/библиотеку по пути файла или по контексту
2. Найди docs/[category]/[name].md
3. Прочитай документацию (даже если "знаешь" - проверь)
4. Выполни задачу
5. Обнови документацию если что-то изменилось
6. Документируй НОВЫЕ компоненты если их не было
```

## Правило 4a: EdgeQL / dbqueries pipeline — читай AGENT_IMPLEMENTATION_GUIDE §Layer 2 ПЕРЕД любым изменением в cms-service / auth-service

**⚠️ HIGH PRIORITY** — незнание этого pipeline приводит к часам debugging.

**Quick reference** (полная диаграмма в `docs/AGENT_IMPLEMENTATION_GUIDE.md` §Layer 2):

```
dbqueries/*.edgeql          ← source (ручное редактирование)
  ↓ pnpm generate:edgeql:queries
edgeql/queries.{js,d.ts}    ← generated, ОБЯЗАН быть в working tree
  ↓ tsc с tsconfig.paths "@edgeql/*" → "./edgeql/*"
dist/*.js с require()        ← НЕ переписывается для wildcard paths!
  ↓ Node.js module resolution
node_modules/@edgeql/queries ← не существует → 💥 Cannot find module
```

**Если build ломается** с `TS2307: Cannot find module '@edgeql/queries'` ИЛИ `Cannot find module '@edgeql/queries'` at runtime — читай `docs/KNOWN_ISSUES.md` #18 + `docs/AGENT_IMPLEMENTATION_GUIDE.md` §Layer 2 → "⚠️ ПОЛНЫЙ PIPELINE".

**Quick fix:**
```bash
git checkout HEAD -- apps/backend/{cms,auth}-service/edgeql/queries.{js,d.ts}
```

---

## Правило 5: Работа с зависимостями

### Перед обновлением/добавлением/удалением пакетов:

**Обязательно сверяться с документацией:**
```
docs/
└── DEPENDENCIES.md    # Актуальный статус всех зависимостей
```

**Workflow для работы с зависимостями:**
```
1. Перед началом: прочитать docs/DEPENDENCIES.md
2. Найти пакет в секции [Technology] → [Backend/Frontend Dependencies]
3. Проверить текущую версию и заметки
4. После изменения зависимости:
   - Обновить версию в DEPENDENCIES.md
   - Добавить запись в секции "Changes" с датой
   - Если удалён — переместить в секцию "Removed" или удалить
```

**Что отражать в DEPENDENCIES.md:**
- Название пакета
- Текущая версия
- Новая версия (если обновлён)
- Где используется (список сервисов/библиотек)
- Дата изменения
- Примечания (breaking changes, миграция и т.д.)

**Формат записи при изменении:**
```markdown
### [Package Name]
- **Version:** X.Y.Z → W.V.U
- **Updated:** YYYY-MM-DD
- **Services:** @kvads/service1, @kvads/service2
- **Notes:** [Breaking changes / Migration required / Safe update]
```

---

## Правило 6: Не оставляй за собой мусор

### Золотое правило

> **Видишь какие-то файлы в `git status`? Они автогенерируются? → в `.gitignore`.**
> **Видишь свои правки? → коммить. Видишь чужие? → спроси владельца, не трогай.**

Это правило проверяется **ДО** и **ПОСЛЕ** каждой задачи. Если агент
не может объяснить, откуда каждый файл в `git status` — это FAIL.

### Главное правило

После завершения задачи (или при передаче работы другому агенту)
рабочая копия должна быть чистой. Это значит:

- `git status --porcelain` возвращает пустую строку
- Нет "не моих" файлов, на которые все закрывают глаза
- Нет сгенерированных артефактов, ожидающих коммита
- Нет трекнутых auto-generated файлов, которые ДОЛЖНЫ быть в `.gitignore`

### Почему это важно

- **Раздражение пользователя** — каждый раз приходится разбираться
  что тут твоё, что чужое
- **Потеря контекста** — следующий агент не знает историю файлов
- **Regressions** — незакоммиченные правки могут пропасть при `git stash`
- **Мусор в репо** — если auto-generated файл попал в commit, его потом
  сложно вычистить (нужен `git rm --cached` + amend/revert)

### Что считается "мусором"

1. **Мои правки в задаче, которые я не закоммитил** — FAIL, должен быть коммит
2. **Сгенерированные файлы, не покрытые .gitignore** — ДОБАВЬ в `.gitignore`
   (золотое правило). Если файл уже трекнут — `git rm --cached` (НЕ удаляй с диска!)
3. **Чужие правки (другого агента)** — НЕ ТРОГАТЬ, спроси владельца
4. **Артефакты сборки (.pb.js, .interfaces.ts)** — обычно в .gitignore, проверить
5. **Drafts, заметки, temp-файлы** — `git stash --include-untracked` или удалить

### Workflow

- **До начала задачи** → см. `docs/VALIDATION.md` → "0. Pre-task checklist"
- **После задачи** → см. `docs/VALIDATION.md` → "7. Post-task gate"
- **Если не понимаешь откуда файл** → `git stash --include-untracked`, спроси пользователя
- **Если файл нужен в репо** → закоммить в своей ветке с правильным message
- **Если файл auto-generated** → проверь `.gitignore`, добавь паттерн, `git rm --cached`

### Как распознать auto-generated файл

- В имени есть `.generated.`, `.auto.`, `__generated__`
- Заканчивается на `.pb.ts`, `.pb.js`, `.interfaces.ts` (gel/proto)
- Содержит header вроде `// AUTO-GENERATED`, `// DO NOT EDIT`
- Появился после `pnpm install`, `pnpm generate`, `pnpm build`
- Массово изменился без твоего вмешательства (>100 строк diff)

Если 2+ признака совпадают — это auto-generated, в `.gitignore` его.

### Исключения

- **WIP / draft** → можно держать в `git stash`, но явно упомянуть в финальном отчёте
- **Hotfix** — коммить немедленно в `hotfix/*` ветку, потом создай задачу с пометкой "hotfix"
- **`*.pb.js`** — НЕ auto-generated в нашем setup, собирается через tsc,
  коммитится в репо (см. `docs/VALIDATION.md` "Частые ошибки")

---

## Исключения

- **Тривиальные задачи** (typo fix, rename variable, single-line change) — можно не обновлять docs
- **Быстрые hotfixes** — обнови документацию потом, если есть время
- **Когда точно знаешь что делаешь** — пропусти чтение, но обнови docs после

**Как определить тривиальность:**
- Задача затрагивает ≤1 файл
- Не меняет API/структуру
- Не добавляет новых зависимостей
- Не требует понимания архитектуры

---

## Правило 7: Не читай/прави больше 4-5 файлов за раз

### Проблема

Агенты, которые пытаются редактировать 15+ файлов за один проход, сталкиваются с:
- **OOM (Out of Memory)** — контекст накапливается, сессия зависает
- **Session hang** — агент перестаёт отвечать, не может завершить работу
- **Частичный результат** — половина файлов обновлена, половина нет, конфликт при коммите

### Правило

> **Один проход = 4-5 файлов максимум.** Если задача затрагивает больше — разбить на подзадачи через `task()` или TODO-список.

### Как соблюдать

- Перед началом работы: `git status --porcelain` + `git diff --stat` → посчитать количество изменённых файлов
- Если >5 файлов → создать подзадачи, делегировать через `task()`
- Если задача «на грани» (5-7 файлов) — допустимо, но с осторожностью: проверять `git status` после каждого коммита

### Связанные правила

- `docs/AGENT_RULES.md` §Правило 4 — минимальный workflow
- AGENTS.md "Clean working tree" — не оставляй мусор

---

## Правило 8: TypeScript — только camelCase + EdgeQL/ESDL конвенция

### Золотое правило

> **Все идентификаторы TypeScript должны быть в camelCase. snake_case запрещён.**
> **Все ESDL поля и EdgeQL параметры — camelCase.** snake_case в БД-слое = баг, не convention.

### Таблица именования (TypeScript)

| Категория | Формат | Пример |
|-----------|--------|--------|
| Переменная | camelCase | `userData`, `isActive` |
| Функция | camelCase | `getUserById()`, `handleClick()` |
| Свойство объекта | camelCase | `config.firstName` |
| Параметр функции | camelCase | `(userId: string)` |
| Тип / Интерфейс | PascalCase | `UserResponse`, `CreateUserDto` |
| Enum member | PascalCase | `UserStatus.Active` |
| Константа уровня модуля | UPPER_CASE | `MAX_RETRY_COUNT` |
| Env variable | UPPER_CASE | `DATABASE_URL` |

### Таблица именования (ESDL + EdgeQL)

| Категория | Формат | Пример |
|-----------|--------|--------|
| ESDL поле (в `dbschema/*.esdl`) | camelCase | `accountId`, `createdAt`, `orgName` |
| EdgeQL параметр (в `dbqueries/*.edgeql`) | camelCase | `$accountId`, `$orgId`, `$keyHash` |
| ESDL тип / скаляр | PascalCase | `Organization`, `PublicationStatus` |
| Computed property | camelCase | `totalOrdersCount := count(.orders)` |

### Почему

- **Согласованность** — вся кодовая база использует один стиль
- **Читаемость** — `snake_case` выглядит чужеродно в TypeScript/JS
- **Инструменты** — автодополнение, рефакторинг, LSP работают лучше
- **Gel/EdgeDB chain** — ESDL → TypeScript-типы → EdgeQL-функции → TypeScript-call-sites. snake_case в схеме = snake_case во всех слоях.

### Запрещено

```typescript
// ❌ snake_case — НЕ используй
const user_name: string = "Vasya";
const max_retry_count: number = 3;
function get_user_by_id(user_id: string) { ... }
```

```sql
-- ❌ snake_case в ESDL — НЕЛЬЗЯ
type Organization {
  account_id: uuid;
  created_at: datetime;
}
```

```edgeql
-- ❌ snake_case в EdgeQL параметрах — НЕЛЬЗЯ
with
  org := (select Organization filter .id = <uuid>$organization_id)
insert Member {
  account := (select Account filter .id = <uuid>$account_id)
}
```

### Правильно

```typescript
// ✅ camelCase
const userName: string = "Vasya";
const maxRetryCount: number = 3;
function getUserById(userId: string) { ... }
```

```sql
-- ✅ camelCase в ESDL
type Organization {
  accountId: uuid;
  createdAt: datetime;
}
```

```edgeql
-- ✅ camelCase в EdgeQL параметрах
with
  org := (select Organization filter .id = <uuid>$organizationId)
insert Member {
  account := (select Account filter .id = <uuid>$accountId)
}
```

### Исключения (можно snake_case в TypeScript)

1. **Автогенерируемые файлы:**
   - `.pb.ts` — protobuf generated
   - `__generated__/` — GraphQL codegen
   - `.interfaces.ts` — Gel EdgeQL generated

2. **GraphQL data:**
   - Response fields от сервера
   - Variables в GraphQL queries

3. **Внешние API contracts:**
   - Поля ответов Pexels API, Telegram Bot API, Yandex Kassa и т.д.
   - Пакеты с такими полями имеют `naming-convention: 'off'` в `.eslintrc.js`

4. **Тесты (на усмотрение):**
   - `describe('my_test_suite')` допустимо
   - Но `userName` в test data — правильно

> **⚠️ EdgeQL — это camelCase, не snake_case.** Параметры в `.edgeql` файлах и поля в `.esdl` схеме — **camelCase**. Исторически `auth-service/dbqueries/*` имел snake_case (LLM-сгенерировано) — это BUG, не convention. Полные правила и контрпримеры см. в `docs/AGENT_IMPLEMENTATION_GUIDE.md` → §Layer 1 (Gel Schema) + §Layer 2 (EdgeQL Query). Tracked in TASKS/76 (auth-service cleanup).

### ESLint enforcement

Правило `@typescript-eslint/naming-convention` (T14 docs-cleanup-expansion) автоматизирует проверку в 10 пакетах с чистым TypeScript. Пакеты с external API snake_case (pexels, tgstat, yandex-kassa, logger, libs/gql) и пакеты с own-code snake_case (auth-service, см. TASKS/76) — rule выключен через `overrides` до завершения cleanup.

См. `apps/backend/.eslintrc.js` конфиг.

---

## Troubleshooting

**Q: Документация устарела и сбивает с толку**  
A: Просто исправь её — это часть твоей работы

**Q: Нет документации на сервис**  
A: Создай `docs/services/[name].md` по аналогии с существующими

**Q: Сервис настолько изменился что документация бесполезна**  
A: Перепиши документацию с нуля на основе того что узнал
