# Git Worktree Workflow

## Overview

В проекте работают несколько AI-сессий параллельно: **documentation session** (правки в `TASKS/`, `docs/`, `CONTRIBUTING.md`), **DevOps session** (правки в `.github/`, `Dockerfile`, `docker-compose.yml`), возможно другие (backend, frontend).

Чтобы коммиты одной сессии не мешали незакоммиченным изменениям другой, каждая сессия работает в **своей Git Worktree** — отдельной директории, привязанной к тому же `.git`, но с независимой working copy.

> **Главное правило:** одна сессия = одна worktree = одна feature-ветка.

## Directory Layout

Стандартная раскладка для машины разработчика:

```bash
~/worktrees/
├── docs/          # Documentation session — feature/<N>-<slug>-docs
├── devops/        # DevOps session — feature/<N>-<slug>-devops
├── backend/       # Backend session (если есть) — feature/<N>-<slug>-backend
└── frontend/      # Frontend session (если есть) — feature/<N>-<slug>-frontend
```

Основная рабочая копия (где запускали `git clone` или `git init`) остаётся на `develop` и используется **только для governance changes** (см. `CONTRIBUTING.md` → §2.5 Task Lifecycle).

### Создание worktree (one-time setup)

```bash
# Из основной рабочей копии (на develop):
cd ~/projects/kvads-asdasdasd

# Создать worktree для documentation session
git worktree add ~/worktrees/docs -b feature/docs-session develop

# Создать worktree для DevOps session
git worktree add ~/worktrees/devops -b feature/devops-session develop

# Проверить
git worktree list
# /home/user/projects/kvads-asdasdasd       <sha> [develop]
# /home/user/worktrees/docs                   <sha> [feature/docs-session]
# /home/user/worktrees/devops                 <sha> [feature/devops-session]
```

## Branch Strategy

| Дерево | Ветка | Назначение |
|--------|-------|-----------|
| Основная копия | `develop` | Governance: `TASKS/`, `docs/INDEX.md`, `CONTRIBUTING.md` — коммит напрямую |
| `~/worktrees/docs/` | `feature/<N>-<slug>` | Feature work для documentation session |
| `~/worktrees/devops/` | `feature/<N>-<slug>` | Feature work для DevOps session |

**Правила:**
- Каждая feature-ветка базируется на `origin/develop`
- После завершения работы — squash-merge через PR в `develop`
- Локальная feature-ветка удаляется после merge
- Worktree-директория остаётся (для следующих задач той же сессии)

## File Ownership Matrix

| Сессия | Пути владения |
|--------|---------------|
| 📚 Documentation | `TASKS/`, `docs/`, `CONTRIBUTING.md`, `README.md`, `AGENTS.md` |
| 🔧 DevOps | `.github/`, `Dockerfile*`, `docker-compose.yml`, `.husky/`, `.releaserc` |
| 🏗️ Backend | `apps/backend/*`, `libs/*`, `modules/*` |
| 🎨 Frontend | `apps/frontend/*` |

**Правила владения:**
- Сессия **НЕ трогает** чужие пути без явной договорённости в чате
- Если файл попадает в две сессии (например, root `package.json` vs `apps/backend/<svc>/package.json`), согласование через PR в `develop`
- Конфликты на общих файлах (`.gitignore`, `pnpm-workspace.yaml`) решаются через `develop`

## Sync Workflow

### Перед началом работы в своей worktree

```bash
cd ~/worktrees/docs  # ваша worktree
git fetch origin
git rebase origin/develop   # подтянуть свежий develop
```

`rebase`, не `merge` — чтобы история оставалась линейной.

### Перед push (после завершения работы)

```bash
cd ~/worktrees/docs
git fetch origin
git rebase origin/develop   # подтянуть чужие изменения пока вы работали
# Если есть конфликты → resolve → git rebase --continue
git push origin feature/<N>-<slug>
```

## Merge Workflow

1. Push в feature-ветку (см. Sync Workflow)
2. Открыть PR: `gh pr create --base develop --title "<N>: <title>" --body "Closes #<N>"`
3. Дождаться CI (если есть `.github/workflows/`)
4. Chat-confirm с пользователем: «Всё готово? Можно мержить?»
5. После подтверждения: `gh pr merge --squash --delete-branch`
6. Синхронизировать свою worktree:

   ```bash
   git fetch origin
   git rebase origin/develop
   ```

7. Если локальная feature-ветка ещё существует — удалить:

   ```bash
   git branch -d feature/<N>-<slug>
   ```

## Conflict Resolution

Конфликты возникают когда:
- Две сессии меняют один файл (например, `package.json`, `.gitignore`)
- Documentation сессия правит `CONTRIBUTING.md`, а DevOps сессия — `.github/CODEOWNERS`

**Решение:**

1. `git status` покажет файлы с конфликтами
2. Открыть каждый, разрешить вручную (сохранить логику обеих сторон)
3. `git add <resolved-file>`
4. `git rebase --continue`
5. Push и продолжить

**Превентивные меры:**
- Согласовать заранее в чате, если предсказуем общий файл
- Делить крупные задачи на части, чтобы минимизировать overlap
- Использовать `git log --graph --oneline --all` для визуализации расхождений

## Cleanup

### После merge PR

```bash
cd ~/worktrees/docs
git fetch origin
git rebase origin/develop
git branch -d feature/<N>-<slug>    # удалить локальную ветку
```

### Если worktree больше не нужен целиком

```bash
cd ~/projects/kvads-asdasdasd      # основная копия
git worktree remove ~/worktrees/docs
git branch -D feature/docs-session  # удалить базовую ветку сессии (если ещё есть)
```

### Очистка призраков

```bash
git worktree prune   # убрать информацию о worktree, чья директория была удалена вручную
```

## Common Operations (Cheatsheet)

```bash
# Список всех worktrees
git worktree list

# Проверить, в какой worktree я сейчас
git worktree list | grep "$(pwd)"

# Создать новую feature-ветку в своей worktree
cd ~/worktrees/docs
git fetch origin
git checkout -b feature/<N>-<slug> origin/develop

# Подтянуть свежий develop в свою worktree
git fetch origin && git rebase origin/develop

# Посмотреть все ветки (локальные + remote)
git branch -a

# Удалить локальную feature-ветку (после merge)
git branch -d feature/<N>-<slug>

# Удалить worktree целиком
cd ~/projects/kvads-asdasdasd
git worktree remove ~/worktrees/docs
```

## Notes

- `.git/` общий для всех worktrees — push из одной сессии виден другим после `git fetch`
- Агент-исполнитель (atlas) должен знать свою worktree — это фиксируется в `.omo/boulder.json` поле `worktree_path`
- При запуске нескольких сессий параллельно — каждая обязана работать в своей worktree
- Этот документ — governance, живёт в `develop`
