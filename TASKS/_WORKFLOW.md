# TASKS Workflow

## Overview

This directory contains all project tasks as the single source of truth. All team members and automated systems reference these files for task management.

## File Layout

```
TASKS/
├── INDEX.md          — Master kanban board (Backlog / In Progress / Done)
├── _WORKFLOW.md      — This file (conventions and workflow)
├── 64-dto-for-api-gateway.md    — Individual task file (example)
├── 8-dependabot-setup.md        — Task file example
└── ...
```

## INDEX.md Structure

### YAML Frontmatter
```yaml
---

kanban-plugin: board

---
```

**DO NOT modify the YAML frontmatter.** It is required by the Obsidian kanban plugin.

### Sections
```
## Backlog     — Tasks not yet started
## In Progress — Tasks currently being worked on
## Done        — Completed tasks
```

### Task Format in INDEX.md
```markdown
- [ ] **N.** Task Title
- [x] **N.** Completed Task
```

## Task Numbering

- **Allocation**: Manual. Before creating a new task, check `INDEX.md` for the highest existing number and use `max(N) + 1`.
- **Never reuse**: Deleted task numbers are permanently retired.
- **Gaps allowed**: Missing numbers (e.g., from deleted tasks) are normal. Do not fill them.

## Individual Task Files

### Format
```markdown
# Task #{N}: {Title}

**Status**: Backlog | In Progress | Done
**Branch**: `{N}-{slug}`

---

## Description
{description from INDEX.md or spec}

## Draft Plan
(future plan, filled before moving to .omo/plans/)

## Notes
(optional notes, links, context)
```

### Filename Convention
- Pattern: `{N}-{slug}.md`
- Slug: lowercase Latin letters, numbers, hyphens
- Example: `64-dto-for-api-gateway.md`, `8-dependabot-setup.md`

### Transliteration Rules (for Cyrillic titles)
- Convert Cyrillic to Latin equivalents
- Example: `Сделать DTO для API Gateway` → `dto-for-api-gateway`

## Branch Naming

```
{N}-{slug}
```

Examples:
- `64-dto-for-api-gateway`
- `8-dependabot-setup`
- `42-audit-log-implementation`

## PR Title Format

```
{N}: {title}
```

Examples:
- `64: DTO for API Gateway`
- `8: DependaBot Setup`
- `42: AuditLog Implementation`

## Edit Boundaries

### Allowed Changes (anyone)
- Edit task description within your task file
- Update Draft Plan section
- Add Notes
- Change task Status (Backlog → In Progress → Done)

### Prohibited Changes (requires PR review)
- Modifying YAML frontmatter in INDEX.md
- Changing section headers (`## Backlog`, `## In Progress`, `## Done`)
- Renumbering tasks
- Deleting Done tasks from INDEX.md
- Changing another developer's task status

## Conflict Resolution

When two branches modify `INDEX.md` simultaneously:

1. Git will detect a merge conflict
2. Manually resolve the conflict — keep both task additions
3. Never delete another developer's task entries
4. If in doubt, ask the task owner before resolving

## Archive Policy

- **Done tasks**: Remain in `INDEX.md` under `## Done` section
- **Task files**: Never deleted — archived with `Done` status
- **No archival folder**: All task files stay in `TASKS/` for history

## Symlink

The Obsidian vault file `Задачи.md` is a **relative symlink** pointing to `TASKS/INDEX.md`:

```bash
Задачи.md -> ../../../Programs/TypeScript/asdasdasd/TASKS/INDEX.md
```

Edits in Obsidian write directly to the repository file. After editing in Obsidian:
```bash
git add TASKS/INDEX.md && git commit -m "{N}: update task description"
```

## v1 Limitations

- No CI/CD integration
- No automated synchronization
- No GitHub Issues integration
- No Obsidian plugins (Dataview, Templater)
- Manual task file creation
- Manual commit after Obsidian edits

## Adding a New Task

1. Find next number: `grep -oP '^\- \[.\] \*\*\K[0-9]+' TASKS/INDEX.md | sort -n | tail -1`
2. Create `TASKS/{N}-{slug}.md` with task format above
3. Add to `INDEX.md` under appropriate section: `- [ ] **{N}.** Task Title`
4. Commit: `git add TASKS/ && git commit -m "feat: add task #{N}"`

> **Полный цикл задачи (после создания):** см. `CONTRIBUTING.md` → "§2.5. Task Lifecycle".

---

## LLM-Agent Workflow

Этот раздел — инструкция для AI-агентов (OpenCode, Claude, etc.)
по добавлению задачи в репозиторий.

### Важно: Task vs Plan

**Создание задачи (task) — это НЕ создание плана (plan).**
- **Task**: запись в TASKS/INDEX.md + TASKS/{N}-{slug}.md — "что нужно сделать"
- **Plan**: .omo/plans/{name}.md — "как это сделать" (создаётся Prometheus при `/start-work`)
- Draft plan можно хранить в секции `## Draft Plan` файла задачи
- Если пользователь сказал "спланируй задачу" — это работа Prometheus
- Если пользователь сказал "добавь задачу" — это данный workflow

### Без задачи — нет изменений (главное правило)

**Это фундаментальное правило governance для ВСЕХ агентов.**

| Кто | Правило |
|-----|---------|
| **Prometheus** | Не имеет права создать план `.omo/plans/{name}.md` без привязки к задаче из TASKS/ |
| **Sisyphus** | Не имеет права вносить правки в код без задачи из TASKS/ |
| **Любой агент** | Перед изменением файлов должен проверить: есть ли задача в TASKS/, которая покрывает это изменение? |

**Как проверять:**
1. Найти задачу в TASKS/INDEX.md, которая соответствует запрашиваемой работе
2. Если задачи нет — создать её (через LLM-Agent Workflow)
3. Только после этого — создавать план или вносить изменения

**Исключения:**
- Hotfix (срочное исправление на prod) — можно сначала закоммитить, потом создать задачу с пометкой "hotfix"
- Документация (docs/) — допустима без задачи, если это улучшение существующей docs
- Рефакторинг без изменения поведения — допустим без задачи, если не затрагивает логику

**Пример нарушения:**
❌ Prometheus: "создам план для рефакторинга auth-service"
✅ Prometheus: "сначала создам задачу #166: рефакторинг auth-service", затем "создам план для #166"

### Когда выполнять (триггеры)

| # | Триггер | Действие |
|---|---------|----------|
| 1 | Пользователь явно: "добавь задачу", "создай задачу", "заведи задачу", "задача: ..." | Создать task по описанию. Не создавать план. |
| 2 | Агент не знает чем заняться (завершил все задачи из задачи, VALIDATION.md пройден) | Заглянуть в TASKS/INDEX.md → предложить следующую задачу из Backlog (наиболее подходящую по контексту последней выполненной) |
| 3 | В разговоре с пользователем (Prometheus, Sisyphus или любой агент) возникла идея | Предложить: "Хочешь, создам задачу?" Если пользователь согласен — выполнить workflow. |
| 4 | Задача выполнена в процессе работы | Обновить статус в INDEX.md: `In Progress` → `Done`. Обновить статус в task-файле. |
| 5 | PR/commit замержен в develop/master | Проверить: номер ветки совпадает с номером задачи из TASKS/INDEX.md? Если да — предложить отметить задачу как Done. |
| 6 | Пользователь описал проблему/идею, но не сказал "добавь задачу" | Агент проактивно предлагает: "Хочешь, создам задачу по этой идее?" |
| 7 | При старте новой сессии / нового агента | Прочитать TASKS/INDEX.md и сообщить пользователю: "У тебя X задач в Backlog, Y в In Progress" |

### Шаги (выполнять строго по порядку, 8 шагов)

    1. **Сохранить ВСЁ (включая untracked)**
       ```bash
       git stash -u
       ```
       Флаг `-u` критичен: без него новые файлы (черновики) останутся в рабочей копии.

    2. **Переключиться в develop и обновить**
       ```bash
       git checkout develop
       git pull --rebase origin develop
       ```
       **Важно**: если не на develop и другие агенты ещё работают — **дождаться**. 
       Этот workflow работает только из develop.

    3. **Определить номер новой задачи**
       ```bash
       grep -oP '^\- \[.\] \*\*\K[0-9]+' TASKS/INDEX.md | sort -n | tail -1
       ```
       Реальный формат строки в INDEX.md: `- [ ] **N.** Title` (с `**N.**` markdown).
       Пример: если найдено `65` → новая задача = #66.

    4. **Создать файл задачи** `TASKS/{N}-{slug}.md`:
       ```markdown
       # Task #{N}: {Title}

       **Status**: Backlog
       **Branch**: `{N}-{slug}`

       ---

       ## Description
       {полное описание — минимум 2-3 предложения}

       ## Why
       {почему это нужно — бизнес/техническая причина}

       ## Acceptance Criteria
       - {критерий 1}
       - {критерий 2}

       ## Draft Plan
       (если есть draft — заполнить, иначе оставить пустым)

       ## Notes
       ```

    5. **Обновить INDEX.md**
       - Вставить `- [ ] **{N}.** {Title}` в секцию `## Backlog`
       - **В правильное место по номеру** (не в начало!)
       - Сохранить YAML frontmatter без изменений

    6. **Отправить в GitHub**
       ```bash
       git add TASKS/{N}-{slug}.md TASKS/INDEX.md
       git commit -m "task: #{N} {title}"
       git push origin develop
       ```
       Если push rejected → см. "Обработка конфликта" ниже.

    7. **Вернуться в свою рабочую ветку**
       ```bash
       git checkout <feature-branch>
       ```

    8. **Забрать обновления из develop**
       ```bash
       git pull origin develop
       git stash pop
       ```
       **Зачем pull**: пока мы создавали задачу, **другой агент мог запушить** 
       свои изменения в develop. Нужно подтянуть их перед продолжением работы.
       Только после pull — `git stash pop` (восстановить нашу незакоммиченную работу).

    ### Обработка конфликта номера

    Если push rejected (кто-то уже добавил задачу с таким же номером):
    1. `git pull --rebase origin develop`
    2. Повторить шаг 3 (найти новый max(N))
    3. Пересоздать `TASKS/{N+1}-{slug}.md` с новым номером
    4. Обновить INDEX.md
    5. `git add && git commit && git push`

    ### Обработка merge-конфликта на pull (шаг 2)

    Если `git pull --rebase` показывает конфликты в `TASKS/`:
    - Скорее всего, конфликт в `INDEX.md` (двое правили одну и ту же секцию)
    - Решить вручную: оставить обе задачи, проверить формат
    - `git add TASKS/ && git rebase --continue`

    ### Важно
    - Никогда не пропускай шаг 2 (git pull) — иначе номер может конфликтовать
    - Description должен быть заполнен — пустые задачи запрещены
    - Если пользователь не дал описание — задай уточняющие вопросы

> **Полный цикл задачи (после создания):** см. `CONTRIBUTING.md` → "§2.5. Task Lifecycle".

> **Multi-session work** (каждая сессия в своей worktree): см. `docs/WORKTREE_WORKFLOW.md`.

---

## Rule Against Empty Tasks

### Запрещено
- Создавать файл `TASKS/{N}-{slug}.md` без раздела `## Description`
- Использовать placeholder-описания: "TBD", "todo", "сделать", "fix"
- Создавать задачу с одним словом в описании

### Требования к описанию
- Минимум 2-3 полных предложения
- Должно быть понятно: ЧТО сделать и ПОЧЕМУ
- Если пользователь дал краткое описание — агент должен задать уточняющие вопросы:
  - "Что конкретно нужно сделать?"
  - "Почему это важно?"
  - "Как понять, что задача выполнена?"

### Для агентов
Если пользователь говорит "создай задачу" без описания — НЕ создавай пустой файл.
Сначала задай вопросы, получи описание, только потом создавай.