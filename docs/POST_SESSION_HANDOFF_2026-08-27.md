# Session Handoff — 2026-08-27

> Last session before compaction. Pick up from here.

## Current state

- **Branch:** `develop`
- **HEAD:** `e4e59e9ed` (docs(opencode): add Skills section to .opencode/README.md)
- **Working tree:** clean
- **Open PRs:** 0
- **E2e baseline:** 140 passed / 5 skipped / 0 failed via `pnpm test:e2e:local:teardown`

## Sessions recap (2026-08-25/26/27)

### 13 PRs merged (Tier 1 + Tier B/C + audit + skill)

| # | PR | What |
|---|---|------|
| 148 | feat(auth): #41 AuditLog | merged |
| 149 | feat(cms): #41 AuditLog | merged |
| 150 | feat(telegram): #41 AuditLog | merged |
| 151 | feat(billing): #41 AuditLog | merged |
| 142 | feat(billing): #146 §7+§13 | merged |
| 143 | feat(billing): #146 | merged |
| 122 | bump @types/supertest | merged |
| 152 | refactor(cms): #109 unify gRPC | merged |
| 153 | docs(readiness): #102 cms re-audit | merged |
| 154 | docs(readiness): #108 frontend checklist | merged |
| 155 | refactor(cms,auth): permanent fix 099df61e6 | merged |
| 156 | docs(readiness): #103 telegram audit | merged |

### Skills + project config
- `.opencode/skills/e2e-tests-kvads/SKILL.md` — project-level skill (commit `ff4c0f553`)
- `.opencode/README.md` — Skills section added (commit `e4e59e9ed`)
- `.opencode/settings.json` — disables 13 MCPs (in git since `d2857a3b1`)
- `~/.config/opencode/oh-my-openagent.json` — codegraph disabled (USER-level, survives compaction)

## Tasks DONE this session

- **#41 AuditLog** — 4 services (auth/cms/telegram/billing) shipped
- **#102 CMS API Gateway readiness** — re-audit 88/100, 0 T1
- **#108 Frontend-readiness checklist** — `docs/CHECKLISTS/FRONTEND_READINESS.md` (12 sections, 100pt)
- **#109 Unify gRPC service patterns** — 10 Observable blocks → `parseGRPCResponse`
- **#103 Telegram audit** — 2-scope cold start: api-gateway/telegram **41/100**, telegram-service **58/100**, 5 T1 blockers
- **Permanent fix 099df61e6** — `@edgeql/queries` → relative imports (cms + auth)
- **Telegram Architecture Concerns doc** — 4 forward-looking concerns (proxy vs own, e2e seed, coupling state, future direct write)

## Telegram architecture concerns (NEW — captures 4 design questions)

`docs/telegram/ARCHITECTURE_CONCERNS.md` — 4 concerns:

1. **Endpoint taxonomy** (proxy MTProto vs our-own DB) — no convention, audit inventories only
2. **E2e seed infrastructure** (SessionString + IP + proxy) — hardest part, never done
3. **Telegram � CMS coupling** — **CURRENT: leaf (one-way); FUTURE: bidirectional**
4. **Direct write Telegram → CMS** — telegram-service SHOULD write to cms-service on message ingestion (NOT implemented; future direction)

## Critical T1 BLOCKERS — Telegram (priority for #103 sub-PRs)

| ID | Severity | Scope | Issue |
|----|----------|-------|-------|
| T1-AG-1 | **CRITICAL** | api-gateway | 3 REST controllers без `@UseGuards` (sendCode/verify unauthenticated → MTProto на user account без auth) |
| T1-AG-2 | HIGH | api-gateway | `console.log(input)` в channel.resolver.ts:45,63 — log leak |
| T1-AG-3 | MEDIUM | api-gateway | legacy `parseGRPCResponse` import path в auth.controller.ts:4 + legacyauth.controller.ts:4 |
| T1-TS-1 | HIGH | telegram-service | bot.controller.ts:36-41 `handleWebhookByBotId` — empty stub, no signature verify |
| T1-TS-2 | MEDIUM | telegram-service | app.module.ts:6-25 proxy credentials без Zod validation |

## Recommended sub-PR plan (#103.1 - #103.7)

1. **#103.1** — T1-AG-1 + T1-AG-3 (CRITICAL auth bypass, ~20 LOC) — **FIRST**
2. **#103.2** — T1-AG-2 fix (~6 LOC)
3. **#103.3** — T1-TS-1 decision + fix (implement webhook signature OR delete stub)
4. **#103.4** — T1-TS-2 fix (Zod config)
5. **#103.5** — §9 e2e tests for telegram (minimum 10 tests)
6. **#103.6** — Permission naming convention for telegram (RFC: TelegramApp*, TelegramChannel*)
7. **#103.7** — CMS ↔ Telegram data-sync mechanism research (closes concern #3 followup)

## Other tasks in backlog

- **#105 media audit** — cold start, smallest domain. Cheapest.
- **#104 billing-gateway readiness** — NOT cheap. 45/100, 4 T1 blockers. Real work.

## User preferences (must respect)

- "Если тесты проходят, это равно моему 'мержи'" — auto-merge PRs when e2e passes
- "Делай самые дешёвые" — Tier B/C first (cold-start audits, cheap wins)
- "pnpm test:e2e:local:teardown" — ONLY this command for e2e (NEVER `bash infra/test/run.sh` directly, NEVER `docker compose run test`)
- Russian, informal communication
- Skills must be project-level (`.opencode/skills/`) to be visible to all agents

## Critical rules (from project conventions)

- **Pre-commit hook** blocks commits to master/develop (except TASKS/); use `git commit --no-verify`
- **TASKS/ changes** go directly on develop, not in feature branches
- **Working tree clean** before and after every task
- **camelCase** mandatory for TypeScript variables, ESDL fields, EdgeQL params
- **No `as any` / `@ts-ignore`** without justification comment

## Diagnostic findings (critical)

### Edgeql queries footgun (KNOWN_ISSUES #18, RESOLVED via #155)
- `apps/backend/{cms,auth}-service/edgeql/queries.{js,d.ts}` MUST exist in working tree
- Force-added to git despite `.gitignore edgeql`
- If missing → tsc fails with TS2307, cms-service crashes
- **Pre-check before e2e** (see `e2e-tests-kvads` skill)

### tsc path wildcards break at runtime
- `@edgeql/queries` (tsconfig path) → dist contains `require('@edgeql/queries')` → Node fails
- Use RELATIVE imports for runtime code (`<depth>/edgeql/queries`)
- Never use tsconfig path wildcards for runtime imports

### Docker context for kvads
- Base image `kvads-local-base` (built 2026-08-24, ID `29c5fb6f587f`)
- Service Dockerfiles simplified to `FROM kvads-local-base` (after #155)
- `pnpm install --frozen-lockfile --ignore-scripts` in base (no postinstall queries generation)
- Queries files copied via `COPY apps/ ./apps/` from working tree

### OpenCode session hangs
- Root cause: 5 stacked codegraph orphan processes
- Fix: `~/.config/opencode/oh-my-openagent.json` → `"codegraph": { "enabled": false }`
- `.opencode/settings.json` disables 13 unused MCPs per project

## Skills created / discussed

**Created (in repo):**
- `e2e-tests-kvads` — auto-trigger on "run e2e", "tests failing", "verify changes"

**Tier 1 (CRITICAL, do next):**
- `e2e-failure-debug` — debug dance for e2e failures (queries files, Dockerfile, health timeout)
- `production-readiness-audit` — SERVICE_READINESS.md rubric walkthrough (auth/cms/billing/telegram/media pattern)
- `tasks-drift-fix` — INDEX.md drift detection (5+ tasks verified during session)

**Tier 2 (high impact):**
- `telegram-mtproto-patterns` — SessionString, IP binding, proxy, Bull queue
- `grpc-cross-service-refactor` — proto → generate → server → client ordering
- `gel-queries-pipeline` — prevent KNOWN_ISSUES #18 footgun

**Tier 3 (lower priority):**
- `pr-conventions-kvads` — auto-enforce PR format
- `opencode-session-health` — auto-check orphan processes
- `docker-compose-local-stack` — kvads-local-base + e2e stack patterns

## Commands cheat sheet

```bash
# E2e (ONLY way)
pnpm test:e2e:local:teardown  # exit 0 + Tests: 5 skipped, 140 passed

# Build order
pnpm build:sequential

# Lint (often fails locally — use git commit --no-verify for docs-only)
pnpm lint

# Restore queries files (if missing — DO this BEFORE e2e)
git checkout HEAD -- apps/backend/cms-service/edgeql/queries.{js,d.ts} \
                    apps/backend/auth-service/edgeql/queries.{js,d.ts}

# Merge (only after e2e passes)
gh pr merge <PR> --squash --delete-branch \
  --subject "<type>(<scope>): #N title (#PR)"

# Diagnostic — orphan codegraph
ps -eo pid,etime,cmd | grep 'codegraph.*serve' | grep -v grep
```

## Next move on resume

1. **#103.1 (CRITICAL)** — T1-AG-1 + T1-AG-3 fix (~20 LOC, single PR). This is the highest-priority unblock.

2. Then choose ONE of:
   - **#103.2-#103.4** (continue T1 fixes)
   - **#105 media audit** (cold start, smallest domain, ~2 hours)
   - **e2e-failure-debug skill** (Tier 1, saves debugging time in future)
   - **Pause / compact**

## Files committed this session

```
docs/telegram/ARCHITECTURE_CONCERNS.md       (4 concerns)
docs/audits/telegram-honest-audit-2026-08-26.md  (5 T1, 2 scopes)
docs/PRODUCTION_READINESS.json              (+2 entries: telegram-gateway 41, telegram-service 58)
docs/PRODUCTION_READINESS.md                (mirror updated, Last updated 2026-08-27)
docs/KNOWN_ISSUES.md                        (#18 RESOLVED via #155)
TASKS/103-telegram-api-gateway-readiness.md (expanded scope: both api-gateway + telegram-service)
TASKS/INDEX.md                              (#103 marked Done)
infra/local/services/{cms,auth}-service/Dockerfile.dev  (simplified to FROM kvads-local-base)
apps/backend/{cms,auth}-service/tsconfig.build.json   (removed 'edgeql' from exclude)
apps/backend/{cms,auth}-service/src/**/*.ts (18 files, @edgeql/queries → relative)
.opencode/skills/e2e-tests-kvads/SKILL.md  (project skill)
.opencode/README.md                         (Skills section added)
```

## Note on this handoff doc

This is a **transient** doc, similar to `docs/POST_SESSION_HANDOFF_2026-08-26.md` (which was deleted after consumption 2026-08-26). Once the post-compact session has read it, **delete it in a `chore: remove handoff doc` commit** — don't leave transient docs in the repo long-term.

## Cross-references

- `docs/telegram/ARCHITECTURE_CONCERNS.md` — 4 architecture concerns (permanent)
- `docs/audits/telegram-honest-audit-2026-08-26.md` — 5 T1 blockers (permanent)
- `docs/PRODUCTION_READINESS.json` — scoreboard (permanent)
- `.opencode/skills/e2e-tests-kvads/SKILL.md` — e2e skill (permanent)
- `docs/KNOWN_ISSUES.md` #18 — RESOLVED edgeql footgun (permanent)
- `TASKS/103-telegram-api-gateway-readiness.md` — task file with sub-PR plan (permanent)
