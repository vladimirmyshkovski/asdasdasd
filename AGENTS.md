# AGENTS.md

High-signal reference for AI agents. Every line exists because an agent would likely miss it otherwise.

## Quick-start commands

```bash
pnpm install                        # install all workspace deps
pnpm lint                           # eslint across ALL packages
pnpm build:sequential               # build in dependency order (parallel WILL fail on clean)
pnpm start:dev                      # run ALL dev servers concurrently
pnpm generate                       # regen proto + edgeql + gql codegen
pnpm --filter @kvads/proto build    # build a single package
pnpm --filter @kvads/e2e-tests test:e2e  # e2e tests (supertest REST + Playwright GQL)
pnpm test:e2e:local                       # local e2e: docker compose up + suite + auto-teardown
pnpm test:e2e:local:teardown             # tear down local e2e containers without running tests
pnpm pr                             # create PR with Closes #N auto-injected from branch
pnpm pr:check                       # local mirror of Task Lifecycle Check (§2.5) — fail in <1s before pushing
```

**Local e2e в одну команду:** `pnpm test:e2e:local:teardown` поднимает test stack через docker compose, прогоняет supertest + Playwright, и сам делает teardown. Сценарий — `infra/test/run.sh`. Версия без `:teardown` оставляет стэк запущенным для отладки; чисто убить в одной команде нельзя — только через `docker compose -f infra/test/docker-compose.yml down -v`.

**`pnpm build:sequential` order:** `@kvads/proto` → `@kvads/content-parser` → `@kvads/*-module` + `server` → `@kvads/*-service`. `pnpm build` (parallel) only works for incremental builds after a sequential one.

## Обязательно перед началом работы

- Прочитай `CONTRIBUTING.md` → §2.5 Task Lifecycle
- Прочитай `docs/VALIDATION.md` → §8 Done Criteria
- Прочитай **`docs/KNOWN_ISSUES.md` issue #1** — **CI e2e использует pre-built `latest` image, НЕ исходный код ветки**.
  - `e2e.yml:53-63` делает `docker pull ghcr.io/vladimirmyshkovski/{api-gateway,auth-service,cms-service}:latest`
  - **Source of truth — `pnpm test:e2e:local`** (собирает image из source)
  - Перед debugging CI e2e failure: `docker run --rm ghcr.io/vladimirmyshkovski/api-gateway:latest grep <новый_код_или_endpoint>` — если **НЕ** находит, image outdated, **не** твой PR сломан
  - **Не** добавляй retries / skip flaky tests / помечай pre-existing — это скрывает real bug

## Detailed rules

For full agent rules covering: auto-generated file detection, trash categories, dependency update format with the DEPENDENCIES.md workflow, trivial task criteria (≤1 file, no API change, no new deps, no architecture understanding), naming conventions (camelCase only for TypeScript), file limits (4-5 per pass), and the "code > documentation" priority principle — see `docs/AGENT_RULES.md`.

## Known issues

| Symptom | Cause | Action |
|---------|-------|--------|
| `pnpm lint` fails (env mismatch) | CI enforces Node 22.9.0, local may differ | `git commit --no-verify` for docs-only changes |
| `payment-service` build fails | WIP service, pre-existing | Skip with `--filter` or pass `|| true` |
| `start:dev` падал на `NOVU_API_KEY` | Novu-клиент создавался в конструкторе и бросал «Missing secret key» | **Исправлено в #218:** клиент создаётся лениво, сервис стартует без ключей |
| Task Lifecycle Check (§2.5) fails on first push | Workflow reads `github.event.pull_request.body` (snapshot at event time); body edits via `gh pr edit`/`gh api PATCH`/`gh run rerun` don't re-trigger CI — only a new commit does | Include `Closes #N` or `TASKS/*.md` in initial `gh pr create --body`; if missed, `git commit --allow-empty && git push` to force fresh workflow run; see `.omo/notepads/task-lifecycle-check-gotchas/issue.md` |
| `Cannot find module './xxx.pb.js'` | Proto JS artifacts not compiled | `pnpm --filter @kvads/proto build` |
| `Cannot find module '@kvads/XXX'` | Dependent package not built | `pnpm build:sequential`, find first failure |

**→ Full list:** [`docs/KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md) (canonical source — append-only)

### KNOWN_ISSUES.md Append-Only Protocol

Agents MAY add entries to `docs/KNOWN_ISSUES.md` when:
- Encountered a recurring issue (≥2 occurrences in different contexts)
- Found root cause and/or workaround

Agents MUST NOT modify existing entries created by other agents.
Agents MUST append new issues inline in their current PR (no separate PR per issue).

## Auto-generated files

| Pattern | Source | Committed? |
|---------|--------|------------|
| `*.pb.ts` | `protoc-gen-ts_proto` from `.proto` | yes |
| `*.pb.js` | `tsc` compiles `.pb.ts` for Node runtime | **YES** (not in `.gitignore`!) |
| `**/cms.interfaces.ts` | `@gel/generate` from `.edgeql` | yes (needed for CI) |
| `apps/frontend/site/.astro/` | Astro build | no (`.gitignore`'d) |
| `**/__generated__/` | graphql-codegen | no (`.gitignore`'d) |
| `*.tsbuildinfo` | TypeScript incremental build | no (`.gitignore`'d) |

**Critical exception:** `*.pb.js` is committed to the repo. `tsc` compiles `.pb.ts` → `.pb.js` at build time and Node needs it at runtime. Do NOT add to `.gitignore`.

## Validation order

1. Pre-task: `git status --porcelain` must be empty
2. Lint: `pnpm lint`
3. Generate: `pnpm generate` (if `.proto` / `.edgeql` / GraphQL changed)
4. Build: `pnpm build:sequential`
5. Post-task: `git status --porcelain` empty → commit → push

If time is short: `pnpm lint` + `pnpm build:sequential` gives ~95% confidence.

## Git workflow

- **Branch:** `feature/{N}-{slug}` from `develop`; `hotfix/*` from `master`
- **Commit:** `<type>(<scope>): #{N} {title}` — enforced by commitlint + husky
  Types: `feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert`
- **PR target:** feature → `develop`; hotfix → `master` AND `develop`
- **Pre-commit hook** blocks commits to `master` and `develop` (except `TASKS/` in develop);
  also runs `pnpm lint` on every commit
- `TASKS/` changes should go directly on `develop`, not in feature branches
- **Squash-merge** to `master` requires a conventional commit title (affects `semantic-release`)

## Clean working tree (no trash)

Before and after every task: `git status --porcelain` must be empty or fully explainable. Every untracked or changed file must have a known fate: **commit / stash / `.gitignore` / left intentionally**. If you cannot explain it, stop and ask. No exceptions.

## Agent Self-Learning Protocol

**BEFORE asking user** about preferences or project facts — run the
**structured discovery pass** in
[`docs/user-context/project-facts/structure-search-pattern.md`](docs/user-context/project-facts/structure-search-pattern.md).
The minimum is still:
```bash
ls docs/user-context/preferences/ docs/user-context/project-facts/ docs/user-context/decisions/
grep -ri "<topic>" docs/user-context/
```
but the structured pass goes wider (TASKS/, KNOWN_ISSUES, also see the
grep one-liners by topic at the bottom of the linked file).

**AFTER learning new info from user:**
1. Create new file in appropriate subdir (NEVER modify others' files)
2. Use YAML frontmatter with `confidence`, `discovered_at`, `discovered_by`
3. If topic similar to existing: create with `-<aspect>` suffix, don't overwrite
4. Inline commit in current PR (not separate PR)

**EVERY task:**
- Skip questions answered in `docs/user-context/`
- Apply workarounds from `docs/user-context/workarounds/`
- Reference decisions from `docs/user-context/decisions/`

_See [`docs/user-context/README.md`](docs/user-context/README.md) for full schema and protocol._
_The 6-step structured discovery pass lives in
[`docs/user-context/project-facts/structure-search-pattern.md`](docs/user-context/project-facts/structure-search-pattern.md)._

## Architecture

```
apps/backend/        # NestJS microservices (6)
  api-gateway/       #   HTTP/GQL on :3001; gRPC to services on :4001-4005
  auth-service/      #   gRPC :4001
  cms-service/       #   gRPC :4002
  telegram-service/  #   gRPC :4003
  payment-service/   #   gRPC :4004 (WIP)
  billing-service/   #   gRPC :4005 (WIP)
apps/frontend/       # Astro apps (3): app/, publications/, site/
modules/             # 11 shared NestJS modules (gel, common, logger, minio, tgstat,
                     #   yandex-kassa, pexels, novu, posthog, sentry, edgedb)
libs/                # 3 shared libs: proto/, gql/, content-parser/
tests/e2e/           # E2E test suite
docs/                # Service/lib/frontend docs — read before touching unfamiliar area
TASKS/               # Task tracking (Obsidian kanban, INDEX.md + per-task files)
```

- **API gateway** is the only entry point for HTTP and GraphQL. All inter-service communication is gRPC via `@kvads/proto`.
- **Database:** Gel (EdgeDB, PostgreSQL-backed). Each service has its own `dbschema/` directory.
- **Shared graphql models** live in `@kvads/gql`; shared protobuf definitions in `@kvads/proto`.

## Docs before modification

Check `docs/` for the domain before changing any service or library. If stale, fix it — don't leave misleading docs behind.

Update `docs/DEPENDENCIES.md` when adding, removing, or updating packages.

**Перед изменением `.edgeql` или `.esdl` файлов** — прочитай `docs/AGENT_IMPLEMENTATION_GUIDE.md` §Layer 1 (Gel Schema) + §Layer 2 (EdgeQL Query). camelCase для ESDL полей и EdgeQL параметров обязателен (см. также `docs/AGENT_RULES.md` Правило 8).

## Subdirectory AGENTS.md

Service-/module-specific AGENTS.md live in each high-complexity directory (per `/init-deep` scoring matrix, ≥12). Each file is 30-80 lines, telegraphic style, references (does NOT duplicate) this root + `docs/AGENT_RULES.md`.

| Directory | Purpose |
|-----------|---------|
| `apps/backend/api-gateway/AGENTS.md` | HTTP/GQL entry point; Apollo autoSchemaFile; Swagger; gRPC client to all services |
| `apps/backend/auth-service/AGENTS.md` | gRPC microservice :4001; 7 proto domains; auth.esdl |
| `apps/backend/telegram-service/AGENTS.md` | gRPC microservice :4003; 5 proto domains; 186 src files |
| `apps/backend/cms-service/AGENTS.md` | gRPC microservice :4002; Schedule + Bull/Redis queue |
| `apps/backend/payment-service/AGENTS.md` | gRPC microservice :4004 (**WIP**); 5 proto domains; standalone build |
| `apps/backend/billing-service/AGENTS.md` | Hybrid HTTP+gRPC :4005 (**WIP**); NowPayments crypto |
| `apps/frontend/app/AGENTS.md` | Astro main app (Telegram Web Client); 226 files; PWA; Flowbite |
| `apps/frontend/site/AGENTS.md` | Public site; SSR :2999 \|\| Netlify; i18n (en/ru) |
| `apps/frontend/publications/AGENTS.md` | Publications viewer; minimal layout |
| `modules/common-module/AGENTS.md` | `parseGRPCResponse()` + client.options mega-map; imported 88x in api-gateway |
| `modules/logger-module/AGENTS.md` | Structured logger; ESLint naming-convention off |
| `modules/gel-module/AGENTS.md` | Gel DB provider; top-3 imported module |
| `modules/yandex-kassa-module/AGENTS.md` | YooKassa payments; ESLint naming-convention off |
| `modules/tgstat-module/AGENTS.md` | TGStat API; seed.ts for tests; naming-convention off |
| `modules/pexels-module/AGENTS.md` | Pexels stock photos; naming-convention off |
| `libs/proto/AGENTS.md` | Protobuf source of truth; top-1 imported (155 refs); `pnpm generate` |
| `libs/gql/AGENTS.md` | Shared GraphQL models; codegen after api-gateway build |
| `tests/e2e/AGENTS.md` | Playwright E2E; 3 browsers; needs TEST_USER_EMAIL/PASSWORD |
| `docs/AGENTS.md` | Documentation index for agents; uses docs/INDEX.md |

## References

| File | Purpose |
|------|---------|
| `CONTRIBUTING.md` | Full git workflow, branch protection, PR conventions, CI/CD pipeline |
| `TASKS/_WORKFLOW.md` | Task creation, branch naming rules, LLM-agent governance |
| `docs/VALIDATION.md` | Pre-task and post-task gates with detailed troubleshooting |
| `docs/ONBOARDING.md` | Project onboarding (Gel setup, env vars, local development) |
| `docs/AGENT_IMPLEMENTATION_GUIDE.md` | Code patterns, implementation conventions. **Layer 1 + Layer 2 — naming convention для ESDL и EdgeQL (camelCase).** |
| `docs/AGENT_RULES.md` | Expanded agent rules — docs priority, trash cleanup, dependency updates, exceptions. **Правило 8 — TypeScript camelCase + EdgeQL/ESDL правила.** |
