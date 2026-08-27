# Session Handoff — 2026-08-26

> Last session before compaction. Pick up from here.

## Current state

- **Branch:** `develop`
- **HEAD:** `a6c1224fd` (docs/known-issues: #18 RESOLVED)
- **Working tree:** clean
- **Open PRs:** 0
- **E2e baseline:** 140 passed / 5 skipped / 0 failed via `pnpm test:e2e:local:teardown`

## Recent PRs merged (Tier 1 + Tier B/C)

| PR | What | Status |
|----|------|--------|
| #148 | feat(auth-service): #41 AuditLog | merged |
| #149 | feat(cms-service): #41.1 AuditLog | merged |
| #150 | feat(telegram-service): #41.2 AuditLog | merged |
| #151 | feat(billing-service): #41.3 AuditLog | merged |
| #143 | feat(billing): #146 §7 §13 | merged |
| #122 | bump @types/supertest | merged |
| #123 | bump @types/node | **REVERTED** (TS 4.9.5 incompatibility) |
| #152 | refactor(cms-service): #109 unify gRPC | merged |
| #153 | docs(readiness): #102 cms re-audit | merged |
| #154 | docs(readiness): #108 frontend checklist | merged |
| #155 | refactor(cms,auth): permanent fix 099df61e6 | merged |

## Tasks DONE in this session

- **#41 AuditLog** — all 4 services (auth/cms/telegram/billing) shipped
- **#102 CMS API Gateway readiness** — re-audit confirms 88/100, 0 T1
- **#108 Frontend-readiness checklist** — new doc `docs/CHECKLISTS/FRONTEND_READINESS.md`
- **#109 Unify gRPC service patterns** — 10 Observable blocks → `parseGRPCResponse`
- **Permanent fix 099df61e6** — 18 files from `@edgeql/queries` (broken tsconfig path) → relative `'<depth>/edgeql/queries'`
- **OpenCode local config** — `.opencode/settings.json` + `.opencodeignore` + `~/.config/opencode/oh-my-openagent.json` (disable codegraph + 12 unused MCPs for kvads)

## Remaining cheap wins (Tier B/C continued)

- **#103 Telegram API Gateway readiness** — cold start, no entry in `PRODUCTION_READINESS.json` yet. Need to:
  1. Run audit using `docs/CHECKLISTS/SERVICE_READINESS.md`
  2. Write `docs/audits/telegram-honest-audit-<date>.md`
  3. Add to `docs/PRODUCTION_READINESS.json`
  4. Close PRs for any T1 blockers
- **#105 Media API Gateway readiness** — same pattern, smallest domain
- **#104 Billing API Gateway readiness** — NOT cheap. 45/100, 4 T1 blockers. Real work needed (per PR #142/#146).

## Larger work (backlog)

- **CMS W1-W7** (#85-#92) — wait for #84 (CMS backend audit)
- **CMS backend refactor** — split PublicationService/OrderService
- **New services** — #45 Telephony, #46 Network, #47 Media, #54 Trust, #59 Agent
- **#44 Scalar** — replace Swagger + MCP
- **#28 Coverage** — set baseline + enforce

## User preferences

- "Если тесты проходят, это равно моему 'мержи'" — auto-merge PRs when e2e passes
- Prefers cheap wins (Tier B/C) before big projects
- Wants drift detection — periodically audit `TASKS/INDEX.md` vs reality
- Uses `pnpm test:e2e:local:teardown` for e2e (not `bash infra/test/run.sh` directly)
- Communicates in Russian; uses informal tone

## OpenCode environment (user-specific, not in git)

- Killed 2 orphan codegraph processes (5h32m + 3h07m). Watchdog auto-kills after 60s.
- Disabled in `~/.config/opencode/oh-my-openagent.json`:
  ```json
  "codegraph": { "enabled": false }
  ```
- Project-local `.opencode/settings.json` (in git at `d2857a3b1`): disables 13 MCPs unused for kvads backend
- **If sessions still hang**: kill codegraph processes manually, consider disabling more MCPs

## Diagnostic findings (session lessons)

- **e2e queries files**: `apps/backend/{cms,auth}-service/edgeql/queries.{js,d.ts}` MUST exist in working tree (force-added despite `.gitignore edgeql`). If missing, tsc fails with TS2307.
- **Dockerfile workaround removed**: prior session used `node:22.9.0-alpine` + `pnpm install` (no `--ignore-scripts`) to run postinstall and generate queries. PR #155 simplified Dockerfiles back to `FROM kvads-local-base`. NO postinstall needed.
- **tsconfig path wildcards break at runtime**: tsc preserves `@edgeql/queries` as `require('@edgeql/queries')`. Node doesn't honor tsconfig.paths. Use RELATIVE imports for runtime code.
- **Git drift detection**: TASKS/INDEX.md had 5+ tasks marked `[ ]` that were actually Done. After audit + drift fix in `80c9f6859`, INDEX is now accurate.

## Drift fix reference

`80c9f6859` — moved 5 tasks to Done (#27 CI/CD, #64 DTO, #67 e2e tests, #99 CI e2e PR source, #112 readiness CLI) + updated statuses for #102/103/104/105/108/109. Statuses now match actual codebase state.

## Commands cheat sheet

```bash
# E2e (preferred)
pnpm test:e2e:local:teardown

# Build order
pnpm build:sequential

# Lint
pnpm lint

# Read-only checks
pnpm readiness:check:ci

# Restore queries files (if missing)
git checkout HEAD -- apps/backend/cms-service/edgeql/queries.{js,d.ts} \
                    apps/backend/auth-service/edgeql/queries.{js,d.ts}
```

## Next move on resume

1. **#103 telegram readiness audit** — start cold. ~1-2 hours.
   - `find apps/backend/api-gateway/src/telegram -type f` to scope
   - Use `docs/CHECKLISTS/SERVICE_READINESS.md` for rubric
   - Write `docs/audits/telegram-honest-audit-<date>.md`
   - Add entry to `docs/PRODUCTION_READINESS.json`
   - If T1 blockers found, open sub-PRs

OR

2. **#105 media readiness audit** — same pattern, smaller domain (5 files).

Both are cold starts, no pre-existing audit. User's preference is "cheap wins first" — these are the only remaining cheap work.