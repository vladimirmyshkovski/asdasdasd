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
```

**`pnpm build:sequential` order:** `@kvads/proto` → `@kvads/content-parser` → `@kvads/*-module` + `server` → `@kvads/*-service`. `pnpm build` (parallel) only works for incremental builds after a sequential one.

## Обязательно перед началом работы

- Прочитай `CONTRIBUTING.md` → §2.5 Task Lifecycle
- Прочитай `docs/VALIDATION.md` → §8 Done Criteria

## Detailed rules

For full agent rules covering: auto-generated file detection, trash categories, dependency update format with the DEPENDENCIES.md workflow, trivial task criteria (≤1 file, no API change, no new deps, no architecture understanding), naming conventions (camelCase only for TypeScript), file limits (4-5 per pass), and the "code > documentation" priority principle — see `docs/AGENT_RULES.md`.

## Known issues

| Symptom | Cause | Action |
|---------|-------|--------|
| `pnpm lint` fails (env mismatch) | CI enforces Node 22.9.0, local may differ | `git commit --no-verify` for docs-only changes |
| `payment-service` build fails | WIP service, pre-existing | Skip with `--filter` or pass `|| true` |
| `start:dev` crashes on `NOVU_API_KEY` | Missing env var, pre-existing | Ignore, not from your change |
| `Cannot find module './xxx.pb.js'` | Proto JS artifacts not compiled | `pnpm --filter @kvads/proto build` |
| `Cannot find module '@kvads/XXX'` | Dependent package not built | `pnpm build:sequential`, find first failure |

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

## References

| File | Purpose |
|------|---------|
| `CONTRIBUTING.md` | Full git workflow, branch protection, PR conventions, CI/CD pipeline |
| `TASKS/_WORKFLOW.md` | Task creation, branch naming rules, LLM-agent governance |
| `docs/VALIDATION.md` | Pre-task and post-task gates with detailed troubleshooting |
| `docs/ONBOARDING.md` | Project onboarding (Gel setup, env vars, local development) |
| `docs/AGENT_IMPLEMENTATION_GUIDE.md` | Code patterns, implementation conventions. **Layer 1 + Layer 2 — naming convention для ESDL и EdgeQL (camelCase).** |
| `docs/AGENT_RULES.md` | Expanded agent rules — docs priority, trash cleanup, dependency updates, exceptions. **Правило 8 — TypeScript camelCase + EdgeQL/ESDL правила.** |
