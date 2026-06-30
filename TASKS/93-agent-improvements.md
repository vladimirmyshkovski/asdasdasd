# Task #93: Agent Improvements Bundle

**Status**: In Progress
**Priority**: High
**Branch**: `feature/93-agent-improvements`

---

## Description

Бандл улучшений агентной инфраструктуры проекта. Включает три параллельных трека: A — улучшение агентных промптов и правил (AGENTS.md, CLAUDE.md, агентные инструкции), B — доработка валидации и качества кода (linter, валидация перед коммитом, улучшение CI-скриптов), C — оптимизация документации и рабочих процессов (обновление шаблонов, утилит, файлов задач).

## Tracks

### Track A: Agent Prompt & Rules Improvements

Улучшение агентных инструкций, AGENTS.md файлов, правил и конфигураций для AI-агентов.

- [ ] **A1**: Аудит существующих AGENTS.md — проверить актуальность, дублирование, кросс-ссылки
- [ ] **A2**: Обновить корневой AGENTS.md — добавить недостающие сервисы/модули, убрать устаревшие секции
- [ ] **A3**: Обновить docs/AGENT_RULES.md — проверить соответствие текущим конвенциям проекта
- [ ] **A4**: Обновить docs/VALIDATION.md — синхронизировать с реальным процессом CI/CD
- [ ] **A5**: Проверить CLAUDE.md на соответствие проекту — убрать устаревшие инструкции
- [ ] **A6**: Улучшить шаблон TASKS/_TEMPLATE.md — добавить acceptance criteria, definition of done, references секции
- [ ] **A7**: Обновить TASKS/_WORKFLOW.md — синхронизировать с актуальным git-процессом

### Track B: Code Quality & Validation

Доработка валидации, линтинга, проверок перед коммитом и CI-скриптов.

- [ ] **B1**: Аудит pre-commit хуков — проверить что запускается, что должно запускаться
- [ ] **B2**: Обновить `pnpm lint` — убедиться что все пакеты покрыты линтингом
- [ ] **B3**: Проверить `pnpm build:sequential` на чистом репозитории — исправить ошибки сборки
- [ ] **B4**: Проверить `commitlint` конфиг — соответствует ли он CONTRIBUTING.md
- [ ] **B5**: Улучшить CI-пайплайн — добавить валидацию AGENTS.md при изменениях в AGENTS-файлах
- [ ] **B6**: Добавить проверку TASKS/ файлов на соответствие шаблону
- [ ] **B7**: Проверить что все TypeScript strict-флаги включены в tsconfig.json

### Track C: Documentation & Workflow Optimization

Оптимизация документации, рабочих процессов, шаблонов и утилит.

- [ ] **C1**: Аудит docs/ — проверить что все ссылки работают, нет битых ссылок
- [ ] **C2**: Обновить docs/DEPENDENCIES.md — актуализировать список зависимостей
- [ ] **C3**: Обновить docs/ONBOARDING.md — проверить шаги для нового разработчика
- [ ] **C4**: Улучшить CONTRIBUTING.md — добавить секцию про agent workflow
- [ ] **C5**: Проверить .omo/ файлы — актуальность и синхронизацию с проектом
- [ ] **C6**: Создать/обновить скрипты для быстрой проверки состояния проекта (health check)
- [ ] **C7**: Проверить что все AGENTS.md корректно реферируются из корневого AGENTS.md

## Acceptance Criteria

### Track A
- [ ] Все AGENTS.md файлы актуальны, содержат корректные ссылки на смежные файлы
- [ ] AGENT_RULES.md и VALIDATION.md синхронизированы с реальными процессами
- [ ] Шаблон TASKS/_TEMPLATE.md содержит acceptance criteria и definition of done секции
- [ ] Нет дублирования правил между CLAUDE.md, AGENT_RULES.md и AGENTS.md

### Track B
- [ ] `pnpm lint` проходит на всех пакетах без ошибок
- [ ] `pnpm build:sequential` проходит на чистом репозитории
- [ ] Pre-commit хуки корректно запускают валидацию
- [ ] CI пайплайн валидирует AGENTS.md при изменениях
- [ ] Все tsconfig.json содержат strict: true

### Track C
- [ ] Все doc-файлы содержат валидные ссылки (нет 404)
- [ ] DEPENDENCIES.md показывает полный и актуальный список
- [ ] CONTRIBUTING.md включает секцию про agent workflow
- [ ] Health-check скрипт работает и даёт полезный вывод

## Definition of Done

- [ ] Все подзадачи A1–C7 имеют статус completed (или обоснованно cancelled с комментарием)
- [ ] `git status --porcelain` чист (все изменения закоммичены или объяснены)
- [ ] `pnpm lint` проходит без ошибок
- [ ] `pnpm build:sequential` проходит без ошибок (если были изменения в коде)
- [ ] PR создан в develop с описанием изменений по каждому треку
- [ ] Ветка `feature/93-agent-improvements` создана от develop
- [ ] Коммиты следуют конвенции `<type>(<scope>): #93 {message}`

## References

- [CONTRIBUTING.md](../CONTRIBUTING.md) — git workflow, branch protection, CI/CD
- [AGENT_RULES.md](../docs/AGENT_RULES.md) — expanded agent rules
- [VALIDATION.md](../docs/VALIDATION.md) — pre-task and post-task gates
- [TASKS/_WORKFLOW.md](./_WORKFLOW.md) — task lifecycle
- [TASKS/_TEMPLATE.md](./_TEMPLATE.md) — task template
- Root [AGENTS.md](../AGENTS.md) — project structure reference
