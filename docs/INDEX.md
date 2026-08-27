# Documentation Index

> Навигатор по документации проекта. Начни отсюда.

---

## Быстрый старт

| Если нужно... | Открой |
|--------------|--------|
| Понять что это за проект | [`PROJECT.md`](./PROJECT.md) |
| Увидеть все приложения | [`APPS.md`](./APPS.md) |
| Понять архитектуру и data flow | [`ARCHITECTURE.md`](./ARCHITECTURE.md) |
| Узнать правила работы с репозиторием | [`CONTRIBUTING.md`](../CONTRIBUTING.md) |
| Понять правила для AI-агентов | [`AGENTS.md`](../AGENTS.md) |
| Узнать детальные правила для AI-агентов | [`AGENT_RULES.md`](../AGENT_RULES.md) |
| Посмотреть workflow задач | [`TASKS/_WORKFLOW.md`](../TASKS/_WORKFLOW.md) |
| Добавить новую фичу (AI guide) | [`AGENT_IMPLEMENTATION_GUIDE.md`](./AGENT_IMPLEMENTATION_GUIDE.md) |
| Узнать про Git Worktree | [`WORKTREE_WORKFLOW.md`](./WORKTREE_WORKFLOW.md) |
| Быстро начать (онбординг) | [`ONBOARDING.md`](./ONBOARDING.md) |
| Hotfix процедура | [`HOTFIX_PROCEDURE.md`](./HOTFIX_PROCEDURE.md) |
| Настроить push Docker-образов | [`CI_PUSH_SETUP.md`](./CI_PUSH_SETUP.md) |
| Посмотреть известные проблемы / workarounds | [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md) |
| Искать предпочтения / факты в базе знаний агентов | [`user-context/README.md`](./user-context/README.md) |

---

## Структура документации

```
Корень репозитория
├── CONTRIBUTING.md                      ← Правила работы с репозиторием
├── AGENTS.md                             ← Правила для AI-агентов
├── AGENT_RULES.md                        ← Детальные правила для AI-агентов
├── TASKS/
│   └── _WORKFLOW.md                     ← Workflow задач
│
├── KNOWN_ISSUES.md                       ← Известные проблемы и workarounds
│
docs/
│
├── INDEX.md                              ← (вы здесь)
├── PROJECT.md                            ← Общий overview проекта
├── ARCHITECTURE.md                       ← Архитектура: data flow, 7 слоёв, типы
├── APPS.md                               ← Список всех приложений
├── PACKAGES.md                           ← Все пакеты (модули, библиотеки)
├── AGENT_IMPLEMENTATION_GUIDE.md         ← Пошаговый guide для AI-агентов по добавлению фич
│
├── DATABASE.md                           ← Базы данных (EdgeDB, Redis, MongoDB)
├── API.md                                ← API (GraphQL, gRPC, REST)
├── PATTERNS.md                           ← Архитектурные паттерны
│
├── DEPENDENCIES.md                       ← Актуальный статус зависимостей
├── DEPENDENCIES_AUDIT.md              ← Аудит зависимостей
├── ONBOARDING.md                        ← Онбординг новых разработчиков
├── HOTFIX_PROCEDURE.md                  ← Процедура hotfix
│
├── INVESTIGATION.md                      ← Результаты глубоких исследований
├── VALIDATION.md                         ← Чеклист валидации перед деплоем
├── CI-CD.md                              ← CI/CD pipeline workflows
├── CI_PUSH_SETUP.md                      ← PAT + tag policy + push workflow
│
├── services/                             ← Backend сервисы
│   ├── SERVICES.md                       ← Обзор сервисов (начать отсюда)
│   ├── AUTH.md                           ← Auth Service
│   ├── CMS.md                            ← CMS Service
│   ├── TELEGRAM.md                       ← Telegram Service
│   ├── telegram/
│   │   └── ARCHITECTURE_CONCERNS.md       ← 3 design concerns (proxy endpoints, e2e seed, ↔ CMS coupling)
│   ├── PAYMENT.md                        ← Payment Service
│   ├── BILLING.md                        ← Billing Service
│   └── BILLING_AMOUNT_DESIGN.md          ← Дизайн биллинга
│
├── libs/                                 ← Библиотеки
│   ├── LIBS.md                           ← Обзор библиотек (начать отсюда)
│   ├── GQL.md                            ← @kvads/gql
│   ├── PROTO.md                          ← @kvads/proto
│   └── COMMON.md                         ← @kvads/common-module
│
├── frontend/                             ← Frontend
│   ├── FRONTEND.md                       ← Обзор frontend (начать отсюда)
│   ├── APP.md                            ← @kvads/app (основное приложение)
│   ├── PUBLICATIONS.md                   ← @kvads/publications
│   └── SITE.md                           ← @kvads/site (маркетинговый сайт)
│
└── modules/                              ← Shared NestJS модули
    └── MODULES.md                        ← Обзор модулей (начать отсюда)
│
└── user-context/                          ← База знаний AI-агентов
    ├── README.md                          ← Схема и протокол
    ├── SYNTHESIS.md                       ← Процедура обслуживания
    ├── preferences/                       ← Предпочтения пользователя
    ├── project-facts/                     ← Факты о проекте
    ├── decisions/                         ← Архитектурные решения
    ├── workarounds/                       ← Workarounds (см. KNOWN_ISSUES.md)
    ├── _archive/                          ← Архив устаревших записей
    └── _needs-review/                     ← Конфликты, требующие ревью
```

---

## Для разных ролей

### Разработчик (человек)
1. [`PROJECT.md`](./PROJECT.md) — общая картина
2. [`ARCHITECTURE.md`](./ARCHITECTURE.md) — как всё устроено
3. Нужный сервис в `services/` или `frontend/`

### AI-агент (выполнение задач)
1. [`AGENTS.md`](../AGENTS.md) — правила для AI-агентов
2. [`AGENT_IMPLEMENTATION_GUIDE.md`](./AGENT_IMPLEMENTATION_GUIDE.md) — пошаговый guide по добавлению фич
3. Для конкретного сервиса — `services/SERVICE_NAME.md`
4. Для архитектурных вопросов — [`ARCHITECTURE.md`](./ARCHITECTURE.md)

### Исследователь
- [`INVESTIGATION.md`](./INVESTIGATION.md) — что уже исследовано
- [`DEPENDENCIES.md`](./DEPENDENCIES.md) — статус зависимостей
- [`VALIDATION.md`](./VALIDATION.md) — что проверено
