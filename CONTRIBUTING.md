# Contributing

> **Welcome!** This document is for both human contributors and AI agents working on this repository.
> Read this first — it covers the **golden rule**, branch workflow, commit conventions, and PR process.

---

## 1. Golden Rule (Золотое правило)

> **Видишь какие-то файлы в `git status`? Они автогенерируются? → в `.gitignore`.**
> **Видишь свои правки? → коммить. Видишь чужие? → спроси владельца, не трогай.**

This rule is checked **BEFORE** and **AFTER** every task. If an agent cannot explain where each file in `git status` came from — that is FAIL.

**Where to verify:**
- `docs/VALIDATION.md` → "0. Pre-task checklist" (before)
- `docs/VALIDATION.md` → "7. Post-task gate" (after)
- `AGENTS.md` → "Правило 6: Не оставляй за собой мусор"

---

## 2. Branch Workflow (GitFlow)

| Branch | Purpose | Push to it? |
|--------|---------|-------------|
| `master` | Stable, production-ready code | **NO** — only via PR from `develop` |
| `develop` | Latest development, default target | **NO** — only via PR from `feature/*` |
| `feature/{N}-{slug}` | New features / bugfixes | YES — work here |
| `hotfix/*` | Urgent production fixes | YES — work here, then PR to `master` AND `develop` |

- `{N}` = task number from `TASKS/INDEX.md` (e.g., `36`)
- `{slug}` = lowercase Latin transliteration of the task title (e.g., `fix-lint-warnings`)
- Examples: `feature/36-fix-lint-warnings`, `feature/64-dto-for-api-gateway`
- **Direct push to `master` or `develop` is FORBIDDEN** — always go through a PR
- See `TASKS/_WORKFLOW.md` → "Branch Naming" for detailed rules

### When to create a new branch
- For every task in `TASKS/INDEX.md` (Backlog → In Progress)
- For every hotfix (branch from `master`, then merge to BOTH `master` and `develop`)

### When to stay on `develop`
- Documentation-only changes (like this `CONTRIBUTING.md` itself)
- `meta-plan` work (workflow/tooling improvements)
- Trivial typo fixes

---

## 2.5. Task Lifecycle (Полный цикл задачи)

Полный цикл работы с задачей состоит из 6 шагов, от создания задачи до фиксации её завершения. Этот lifecycle применяется к задачам, отслеживаемым через `TASKS/`. Ad-hoc docs-only изменения (типографические правки, мелкие улучшения) могут оставаться на `develop` напрямую, согласно §2.

**Step 1 — Task creation:** Найди или создай задачу в `TASKS/INDEX.md` → см. `TASKS/_WORKFLOW.md` → "Adding a New Task".

**Step 2 — Branch from develop:** Создай ветку от актуального `develop`:
```bash
git checkout develop && git pull --ff-only origin develop && git checkout -b feature/{N}-{slug}
```

**Step 3 — Pre-start-work sync check:** Перед началом работы убедись, что develop не ушёл вперёд:
   (a) `git fetch origin develop && git status --porcelain` (clean tree) + `git pull --ff-only origin develop`
   (b) `git rev-list --left-right --count origin/develop...HEAD` → `0\t0` или только `0\t<num>` (не diverged). Если diverged → `git rebase origin/develop` и повторная проверка.

**Step 4 — Push to task branch:** После завершения плана:
```bash
git push origin feature/{N}-{slug}
```

**Step 5 — Create PR:** После push:
```bash
gh pr create --base develop --title '{N}: {title}' --body 'Closes #{N}. {description}'
```
→ см. §4 PR Conventions.

**Step 6 — Done criteria:** Задача считается завершённой когда выполнены 3 правила из `docs/VALIDATION.md` → "§8. Done Criteria":
   - Workflow зелёный: `gh pr checks X` → lint-and-build passed
   - User confirms OK: Sisyphus спрашивает "Всё готово? Можно мержить?" → пользователь "да"
   - PR merged to develop → `git checkout develop && git pull --ff-only origin develop`

**Этот lifecycle не покрывает `hotfix/*` — см. `docs/HOTFIX_PROCEDURE.md`**

> **Done Criteria (Task Lifecycle):** `docs/VALIDATION.md` → §8

### Common Pitfall: Lifecycle Check always fails on first push

> The `Task Lifecycle Check` workflow reads `github.event.pull_request.body` — a **snapshot captured at event time** (when PR was opened or a commit was pushed). Editing the PR body afterwards does NOT re-trigger the workflow, and `gh run rerun` uses the SAME cached body that failed.
>
> **What does NOT work** (silently fails or reruns with cached body):
> - `gh pr edit --body "..."`
> - `gh pr edit --body-file <file>`
> - `gh api PATCH .../pulls/$N -F body=@file`
> - `gh run rerun <run-id> --failed`
> - `gh pr close $N && gh pr reopen $N`
>
> **What WORKS**: Push a new commit. This creates a new `pull_request` event with the CURRENT body.
>
> ```bash
> git commit --allow-empty -m "chore: trigger CI with updated body"
> git push origin <branch>
> ```
>
> **Fix from the start** (preferred): Always include `Closes #N` or `TASKS/<file>.md` in your initial `gh pr create --body "..."`:
>
> ```bash
> gh pr create --base develop \
>   --title "feat(scope): #78 {title}" \
>   --body "Closes #78

{short description}"
> ```
>
> See `.omo/notepads/task-lifecycle-check-gotchas/issue.md` for the full failure timeline (PR #28 took 8 attempts to pass).

---

## 3. Commit Conventions (Conventional Commits)

We use **Conventional Commits** for all commits.

**Format:**
```
<type>(<scope>): {N} {title}
```

**Types:**
- `feat` — new feature
- `fix` — bug fix
- `chore` — maintenance (deps, config, no logic change)
- `docs` — documentation only
- `refactor` — code change that neither fixes a bug nor adds a feature
- `test` — adding or fixing tests
- `build` — build system or external dependencies
- `ci` — CI configuration

**Examples:**
- `feat(auth): #36 добавить JWT-стратегию`
- `fix(cms): #42 исправить пагинацию в /publications`
- `chore(deps): #3 bump pnpm to 8.10.2`
- `docs: add CONTRIBUTING.md`
- `refactor(proto): split auth.proto into per-service files`

**Why `{N}`?** The task number from `TASKS/INDEX.md`. Makes it trivial to trace any commit back to a task.

**Multi-task commits:** If a commit covers multiple tasks, use comma-separated numbers: `feat(auth): #36, #42 объединить auth и session`.

---

## 4. Pull Request Conventions

**Title format:**
```
{N}: {title}
```

**Examples:**
- `36: Исправить все warning у линтера при запуске pnpm lint`
- `64: DTO для всего в API Gateway`
- `42: AuditLog Implementation`

**Branch → target:**
- `feature/{N}-{slug}` → `develop`
- `hotfix/*` → `master` AND `develop` (via 2 PRs)

**Description must include:**
- Link to `TASKS/{N}-{slug}.md` (the task file)
- What changed (1-2 paragraphs)
- How to test (reference to `docs/VALIDATION.md` steps that pass)
- Screenshots / logs (if applicable)

**Reviewers:** Minimum 1 approval required. The reviewer should be a human (no AI self-merge).

> **Exception:** After explicit user authorization in chat (Sisyphus asks 'Всё готово? Можно мержить?' → user replies 'да'), Sisyphus may merge on the user's behalf via `gh pr merge --merge --delete-branch`. The chat confirmation is the human-in-the-loop gate.

---

## 5. What NOT to commit

> **See also:** `.gitignore` for the full list. Below is the human-readable summary.

### Secrets — NEVER commit
- `.env`, `.env.local`, `.env.*.local`
- `*.pem`, `*.key`, `*.crt`
- API keys, tokens, passwords
- OAuth client secrets

### Auto-generated files — should be in `.gitignore`
- `**/*.interfaces.ts` and `**/*.interfaces.js` (gel-generated from .edgeql)
- `**/__generated__/` (graphql-codegen output)
- `node_modules/`, `dist/`
- `.astro/` (Astro build artifacts)
- `*.tsbuildinfo` (TypeScript incremental build cache)

### Build artifacts
- `*.log`, `coverage/`, `*.lcov`
- `.DS_Store`, `.idea/`, `.vscode/*` (except `settings.json`, `tasks.json`, etc.)

### Local-only files
- `.sisyphus/`, `.omo/` (agent state — never tracked)
- `.npmrc.test`

**Already-committed auto-generated files (legacy):**
- `*.pb.js` is committed because tsc compiles it from `.pb.ts` and the build pipeline needs it
- See `docs/VALIDATION.md` "Частые ошибки" section for details

---

## 6. Pre-commit expectations

`.husky/pre-commit` already runs `pnpm lint` (and warns if you stage `TASKS/` files in a feature branch).

**Before `git commit`:**
- `git status --porcelain` — review what you are about to commit
- `git diff --staged` — actually read the diff, do not just trust `git add .`
- All staged files are either yours (committed in this task) or auto-generated (added to `.gitignore`)

**Before `git push`:**
- `git status --porcelain` is empty (post-task gate)
- Branch is `feature/{N}-{slug}`, not `develop` or `master`
- All commits have proper Conventional Commit messages with `{N}`

**If `pnpm lint` fails:**
- See `docs/VALIDATION.md` → "1. pnpm lint" for troubleshooting
- If it is a pre-existing known issue (gel-generated `*.interfaces.ts`, Astro site) — add to known errors table in `VALIDATION.md`, do not suppress globally

---

## 7. References

| File | Purpose |
|------|---------|
| `TASKS/_WORKFLOW.md` | Task workflow, branch naming, task numbering, LLM-Agent Workflow, conflict resolution |
| `docs/VALIDATION.md` | Pre-task + Post-task gates, build/lint/dev verification |
| `AGENTS.md` | Rules for AI agents (read first, update last after each task) |
| `AGENT_IMPLEMENTATION_GUIDE.md` | Code patterns and implementation guide |
| `.gitignore` | Exhaustive list of ignored patterns |
| `.omo/boulder.json` | Active work session state (auto-managed) |
| `.husky/pre-commit` | Pre-commit hook (lint + TASKS/ branch warning) |
| `docs/WORKTREE_WORKFLOW.md` | Multi-session Git Worktree setup |

---

## 8. Commit Message Hook

Проект использует `commitlint` для проверки коммитов на соответствие Conventional Commits.

**Проверяется:**
- Формат: `type(scope): #N description`
- Type: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert
- Scope: необязательный
- `#N`: номер задачи (например #27)

**Обойти проверку (только для hotfix):**
```bash
git commit --no-verify -m "fix: critical hotfix"
```

---

## 9. Quality Gate

CI built with **atomic workflows** called via `on: workflow_call` only. A single **orchestrator** (`dev.yml`) is the entry point for PR validation.

Quality Gate runs as part of the `dev.yml` orchestrator on every PR to `develop`. It calls `quality-gate.yml` (atomic, no direct trigger):

1. `pnpm run --parallel lint` — линтинг всех пакетов
2. `pnpm build:sequential` — последовательная сборка всех пакетов

**Required status check** для merge: `lint-and-build`

---

## 10. Docker Build & Registry

`build.yml` — atomic workflow (renamed from `docker-publish.yml`), has `on: workflow_call:` with `inputs.push-images` (bool, default false).

- Образы пушатся в GitHub Container Registry: `ghcr.io/{owner}/{service}:{latest,stable}`
- 6 сервисов: api-gateway, auth-service, cms-service, telegram-service, app, site
- Исключены: payment-service, publications, billing-service (WIP)

**Not called by `dev.yml` yet** — reserved for future preprod/prod orchestrators (phase 2).

---

## 11. Deploy Pipeline

`deploy.yml` — atomic workflow with `inputs.environment` (string, default 'dev').

- **dev**: `ghcr.io/...:latest` → `docker compose up -d`
- **preprod**: `ghcr.io/...:stable` → staging VPS
- **prod**: `ghcr.io/...:stable` → production VPS (только после успешного preprod E2E)

Called by `dev.yml` with `if: ${{ false }}` (disabled for now — VPS not ready). Prepared for future preprod/prod orchestrators.

---

## 12. E2E Testing

`e2e.yml` — atomic workflow with `inputs.setup-infra` (bool, default false) and `inputs.run-gql` (bool, default true).

- `e2e-rest`: supertest (REST API) — `pnpm --filter @kvads/e2e-tests test:e2e`
- `e2e-gql`: Playwright (GraphQL через frontend) — `pnpm exec playwright test`

Called by `dev.yml` with `setup-infra: true` — infra (DB, MinIO) spins up fresh for test isolation.

---

## 13. Release Process

`release.yml` — **not part of the atomic refactoring** (out of scope). Uses `on: workflow_run` from e2e on `master`, or manual `workflow_dispatch`.

После успешных E2E на `master` запускается **semantic-release**:

- Создаёт GitHub Release с changelog
- Тег формата: `v{version}`
- Типы коммитов влияют на версию:
  - `feat` → minor
  - `fix` → patch
  - `docs`, `style`, `refactor`, `perf` → patch
  - `wip`, `chore(release)` → skip

---

## 14. Squash-Merge Commit Message

**CRITICAL**: При squash-merge PR в `master`, commit message ДОЛЖЕН быть в conventional commit формате.

GitHub по умолчанию берёт title PR. Убедитесь что title PR:
- Начинается с type: `feat`, `fix`, и т.д.
- Содержит `#N` номер задачи
- Не содержит `WIP`

Пример: `feat(auth): #27 add OAuth login`

Если squash-merge коммит не в формате — релиз не выйдет.

---

## 15. Branch Protection

**Настройка в GitHub UI** (Settings → Branches → Add rule):

**Для `develop`:**
- Branch name pattern: `develop`
- Require pull request reviews before merging
- Dismiss stale pull request approvals
- Require status checks to pass before merging: `lint-and-build`
- Do not allow force pushes

**Для `master`:**
- Branch name pattern: `master`
- Require pull request reviews before merging
- Require linear history
- Require squash merging
- Require status checks to pass before merging: `lint-and-build`
- Do not allow force pushes
- Do not allow deletion

**Важно**: настраивать branch protection ТОЛЬКО после первого успешного запуска workflow (через workflow_dispatch).

---

## 16. Required GitHub Secrets

Для работы CI/CD требуются следующие Secrets (Settings → Secrets and variables → Actions):

| Secret | Description | Required For |
|--------|-------------|--------------|
| `GHCR_PAT` | PAT с `read:packages`, `write:packages` | docker-publish, deploy |
| `RELEASE_PAT` | PAT с `repo` scope | release (semantic-release) |
| `SSH_PRIVATE_KEY` | Приватный ключ для VPS | deploy |
| `SSH_HOST` | IP или домен VPS | deploy |
| `SSH_USER` | Пользователь для SSH | deploy |
| `SSH_PORT` | Порт SSH (обычно 22) | deploy |

**workflow_run token issue**: Все workflow, запущенные через `workflow_run`, получают read-only `GITHUB_TOKEN`. Для операций записи (docker push, semantic-release) используются PAT.

---

## 17. GitHub Container Registry

**Registry**: `ghcr.io`

**Авторизация**:
```bash
echo $GHCR_PAT | docker login ghcr.io -u USERNAME --password-stdin
```

**Image naming**:
- Backend: `ghcr.io/{owner}/api-gateway`, `ghcr.io/{owner}/auth-service`, etc.
- Frontend: `ghcr.io/{owner}/app`, `ghcr.io/{owner}/site`

**Tags**:
- `develop` push → `:{latest}`
- `master` push → `:{stable}`

---

**Last updated:** 2026-06-17
