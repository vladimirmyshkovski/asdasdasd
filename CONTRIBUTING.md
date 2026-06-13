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

---

**Last updated:** 2026-06-13
