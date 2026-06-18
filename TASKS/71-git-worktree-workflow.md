# Task #71: Document Git Worktree workflow for multi-session development

**Status**: Backlog
**Branch**: `71-git-worktree-workflow`

---

## Description

В проекте работают несколько AI-сессий параллельно: **documentation session** (правки в `TASKS/`, `docs/`, `CONTRIBUTING.md`), **DevOps session** (правки в `.github/`, `Dockerfile`, `docker-compose.yml`), возможно другие (backend, frontend).

Чтобы коммиты одной сессии не мешали незакоммиченным изменениям другой, каждая сессия должна работать в **своей Git Worktree** — отдельной директории, привязанной к тому же `.git`, но с независимой working copy.

Нужно подготовить документацию этого workflow: структура директорий, branch strategy, file ownership matrix, sync/merge/cleanup процедуры.

## Why

Без формализованного worktree workflow:
- `git checkout feature/X` в общей рабочей копии может перенести untracked файлы от одной сессии в WIP другой
- Невозможно держать несколько незакоммиченных WIP параллельно
- При параллельной работе два агента конфликтуют на уровне filesystem

Worktree даёт изоляцию: каждая сессия — своя директория, своя ветка, свой `git status`.

## Acceptance Criteria

- [ ] Создан `docs/WORKTREE_WORKFLOW.md` с разделами:
    - Overview (зачем worktree)
    - Directory layout (`~/worktrees/{session}/`)
    - Branch strategy (каждая сессия — `feature/<N>-<slug>` от develop)
    - File ownership matrix (docs session vs DevOps session)
    - Sync workflow (pull from origin/develop)
    - Merge workflow (squash через PR)
    - Conflict resolution
    - Cleanup (`git worktree remove`)
    - Common operations (cheatsheet)
- [ ] Документ bilingual (RU primary, EN inline для команд)
- [ ] Cross-references в `CONTRIBUTING.md`, `TASKS/_WORKFLOW.md`, `docs/INDEX.md`
- [ ] Single commit на develop (`chore:` или `docs:`)

## Draft Plan

- **T0** — Pre-flight: проверить `git status --porcelain` (должен быть пустой), на develop, up-to-date с origin
- **T1** — Написать `docs/WORKTREE_WORKFLOW.md` с полным содержанием
- **T2** — Cross-references в `CONTRIBUTING.md` + `TASKS/_WORKFLOW.md` + `docs/INDEX.md`
- **T3** — Commit + push (`chore:` или `docs:`)
- **T4** — Chat-confirm → переместить `- [ ] **71.**` → `- [x] **71.**` в Done, commit + push
- **F1** — Plan Compliance Audit: проверить все AC

## Notes

- Документ не должен разрастаться — cheatsheet, не tutorial
- Этот документ — governance change, идёт напрямую в develop
- После #71 нужно предоставить prompt для DevOps сессии по task #70 (CI workflow modification)
