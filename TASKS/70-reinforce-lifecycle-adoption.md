# Task #70: Усилить adoption §2.5 — PR template + CI check

**Status**: Backlog
**Branch**: `70-reinforce-lifecycle-adoption`

---

## Description

После добавления §2.5 (Task Lifecycle) в `CONTRIBUTING.md` и §8 (Done Criteria) в `docs/VALIDATION.md` (Task #68) агенты могут игнорировать новые правила: §2.5 — это просто текст, `docs/AGENT_RULES.md` не подгружается в контекст автоматически, и единственная автоматическая проверка сейчас — `husky` pre-commit hook, который ловит lint и формат коммита, но не ловит «забыли chat-confirm перед merge» или «не приложили ссылку на задачу».

Чтобы правила реально применялись, нужен автоматический enforcement на уровне Pull Request:
1. **AGENTS.md** — добавить 4 строки указателя на §2.5 и §8 (минимально, не раздувать — файл подмешивается в каждый промпт).
2. **`.github/PULL_REQUEST_TEMPLATE.md`** — новый файл с чекбоксами, которые автор PR обязан отметить перед merge.
3. **`.github/workflows/quality-gate.yml`** — добавить job `task-lifecycle-check`, который валидирует PR body: наличие `Closes #N` или ссылки на `TASKS/{N}-*.md`, отмеченные чекбоксы §2.5 и §8.

## Why

Без enforcement §2.5 остаётся рекомендацией, а не правилом. Husky pre-commit ловит lint, но не ловит process errors (забыли chat-confirm, забыли приложить задачу). PR template + CI — единственный способ перевести §2.5 из документации в обязательное правило и поднять adoption с ~50% (оценочно) до ~80%+.

## Acceptance Criteria

- [ ] `AGENTS.md` содержит указатель на `CONTRIBUTING.md` → §2.5 и `docs/VALIDATION.md` → §8 (≤4 строки, без дублирования содержимого)
- [ ] Создан `.github/PULL_REQUEST_TEMPLATE.md` с обязательными чекбоксами:
    - [ ] Task #N (ссылка на `TASKS/{N}-*.md`)
    - [ ] §2.5 шаги 1–6 выполнены
    - [ ] §8 Done Criteria: lint-and-build passed, chat-confirm received, branch deleted after merge
    - [ ] «Всё готово? Можно мержить?» → «да»
- [ ] В `.github/workflows/quality-gate.yml` добавлен job `task-lifecycle-check`, который:
    - парсит PR body
    - fail если отсутствует `Closes #N` или ссылка на `TASKS/{N}-*.md`
    - fail если чекбоксы §2.5 / §8 не отмечены
- [ ] Тест #1: открыть тестовый PR без чекбоксов → CI падает с понятной ошибкой
- [ ] Тест #2: открыть PR с отмеченными чекбоксами → CI зелёный
- [ ] Никаких изменений в `docs/AGENT_RULES.md` (документ не auto-loaded, бесполезно для enforcement)
- [ ] Никакого дублирования содержимого §2.5 в `AGENTS.md` (файл в каждом промпте, раздувать нельзя)
- [ ] Pre-commit hook (`husky`) по-прежнему работает (не сломали существующие проверки)

## Draft Plan

- **T0** — Pre-flight: проверить `git status --porcelain` (должен быть пустой), на develop, up-to-date с origin
- **T1** — Создать `feature/70-reinforce-lifecycle-adoption` от develop
- **T2** — Edit `AGENTS.md` — добавить секцию «Обязательно перед началом работы» с указателями на §2.5 и §8 (≤4 строки)
- **T3** — Создать `.github/PULL_REQUEST_TEMPLATE.md` с чекбоксами lifecycle + done criteria (bilingual: RU/EN)
- **T4** — Edit `.github/workflows/quality-gate.yml` — добавить job `task-lifecycle-check`
- **T5** — Локальная валидация: `actionlint` или `yamllint` на workflow
- **T6** — Commit + push на `feature/70-reinforce-lifecycle-adoption`
- **T7** — Chat-confirm → merge через `gh pr merge --squash --delete-branch` → удалить локальную ветку
- **T8** — На develop: переместить `- [ ] **70.**` → `- [x] **70.**` в секцию `## Done`, commit + push
- **F1** — Plan Compliance Audit: проверить все AC выполнены

## Notes

- `AGENT_RULES.md` НЕ трогаем (см. AC — он не auto-loaded)
- AGENTS.md ≤4 строки добавления — критично (файл в каждом промпте)
- Это применение §2.5 lifecycle к самому этому work'у (eat-own-dog-food)
- Discovered gap: `TASKS/69-auth-consistency-fixes.md` существует (DONE) но отсутствует в `TASKS/INDEX.md` — pre-existing tech debt, не в scope этого таска
