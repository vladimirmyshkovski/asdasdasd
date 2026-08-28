---
name: e2e-tests-kvads
description: Run kvads e2e tests using pnpm test:e2e:local:teardown. Use when running e2e tests, debugging test failures, or verifying changes before/after commit. NOT for unit tests (use pnpm test instead). Includes pre-check for queries files, common failure patterns, and recovery steps.
---

# E2E Tests — kvads Project

## The ONE correct command

```bash
pnpm test:e2e:local:teardown
```

This single command does: **spin up containers → wait for ready → run tests → tear down**.

**Baseline expectation:** `Tests: 5 skipped, 140 passed, 145 total` → exit code 0.

**If you see anything else — STOP and investigate, do NOT declare success.**

## Variants

| Command | When to use |
|---------|-------------|
| `pnpm test:e2e:local:teardown` | **DEFAULT.** Full cycle. Use after every change that could affect runtime behavior (Dockerfile, queries, source code, deps). |
| `pnpm test:e2e:local` | Stack stays up for debugging. Use only when you need to inspect logs between test runs. |
| `pnpm test:e2e` | CI/test runner mode. No local stack. Don't use locally unless debugging CI behavior. |
| `bash infra/test/run.sh` (with or without `--teardown`) | **NEVER use directly.** Always go through `pnpm` wrapper — same script, but pnpm invokes correctly with workspace context. |
| `docker compose -f infra/test/docker-compose.yml ...` | **NEVER use directly** for running tests. Only for manual container inspection (`logs`, `ps`). |

## Pre-check (mandatory before running)

Run these 3 checks BEFORE invoking the command. If any fails, fix first.

```bash
# 1. queries.{js,d.ts} files must exist in working tree (force-added despite .gitignore)
ls apps/backend/{cms,auth}-service/edgeql/queries.{js,d.ts} 2>&1 | grep -q queries || \
  git checkout HEAD -- apps/backend/cms-service/edgeql/queries.{js,d.ts} \
                     apps/backend/auth-service/edgeql/queries.{js,d.ts}

# 2. Working tree clean (no source changes accidentally uncommitted)
git status --porcelain | grep -v 'node_modules' | head -5

# 3. Docker images fresh enough
docker images | grep kvads-e2e-local
```

**Why pre-check matters:** The #155 permanent fix relied on `edgeql/queries.{js,d.ts}` being force-added to git. These files can get deleted by git checkouts that don't preserve force-added files. Without them, tsc fails with TS2307 "Cannot find module '../edgeql/queries'".

## Common failures + fixes

### Symptom 1: `Cannot find module '../edgeql/queries'`

**Cause:** `edgeql/queries.{js,d.ts}` deleted from working tree.
**Fix:**
```bash
git checkout HEAD -- apps/backend/cms-service/edgeql/queries.{js,d.ts} \
                   apps/backend/auth-service/edgeql/queries.{js,d.ts}
docker compose -f infra/test/docker-compose.yml build cms auth --no-cache
pnpm test:e2e:local:teardown
```

### Symptom 2: `Health Check has failed! {"cms-service":{"status":"down"...}}`

**Cause:** One of the backend services didn't start. Check container logs.
**Fix:**
```bash
# Find which service
docker compose -f infra/test/docker-compose.yml logs cms | tail -30
docker compose -f infra/test/docker-compose.yml logs auth | tail -30
# Look for: MODULE_NOT_FOUND, TS errors, port conflicts
```

### Symptom 3: `pnpm install --frozen-lockfile` fails in docker build

**Cause:** Lockfile out of sync with package.json, OR postinstall hook fails.
**Fix:**
```bash
pnpm install                    # updates lockfile
git diff pnpm-lock.yaml | head  # verify changes are expected
# Re-run test
```

### Symptom 4: Tests pass but `exit: 1`

**Cause:** Some test command returned non-zero. Look for the actual test summary in the log.
**Fix:**
```bash
grep -E 'Tests:|FAIL|PASS' /tmp/e2e-last.log | tail -10
# Or rerun with verbose:
pnpm test:e2e:local:teardown 2>&1 | tee /tmp/e2e-last.log | tail -50
```

### Symptom 5: `pnpm test:e2e:local` hangs forever

**Cause:** Stack didn't start cleanly. wait-ready.sh timeout.
**Fix:**
```bash
# Check what wait-ready.sh is waiting for
docker compose -f infra/test/docker-compose.yml logs api | tail -50
# Usually means one service is unhealthy — fix that service
```

### Symptom 6: Build cache stale (build succeeds but tests fail in same way repeatedly)

**Cause:** Docker layer cache from old source.
**Fix:**
```bash
docker builder prune -f
docker compose -f infra/test/docker-compose.yml build --no-cache
pnpm test:e2e:local:teardown
```

## What NOT to do

❌ **Don't run `bash infra/test/run.sh` directly** — always through pnpm wrapper.
❌ **Don't declare success on anything other than `Tests: ... 140 passed`** — even 1 fail is a fail.
❌ **Don't use `docker compose -f infra/test/docker-compose.yml run test`** — that's not the test runner.
❌ **Don't skip the queries files pre-check** — KNOWN_ISSUES #18 footgun.
❌ **Don't run e2e with `--ignore-scripts` pnpm install** — the cms/auth-service Dockerfile hack relied on postinstall; current permanent fix uses force-added queries.js.

## Verification (after pass)

```bash
# 1. exit code was 0
echo "exit: $?"  # should be 0

# 2. test summary shows 140 passed
grep 'Tests:' /tmp/e2e-last.log

# 3. no FAIL anywhere
grep -c 'FAIL ' /tmp/e2e-last.log  # should be 0

# 4. teardown actually happened (containers down)
docker compose -f infra/test/docker-compose.yml ps  # should be empty
```

## After e2e pass — merge workflow

Per project owner directive: "Если тесты проходят, это равно моему 'мержи'."

```bash
gh pr merge <PR> --squash --delete-branch \
  --subject "feat(scope): #N title (#PR)"
```

## Related docs

- `AGENTS.md` §Quick-start commands
- `docs/KNOWN_ISSUES.md` #18 — `@edgeql/queries` footgun (queries files must be committed)
- `infra/test/run.sh` — the actual script (don't call directly)
- `infra/test/docker-compose.yml` — test stack definition
- `apps/backend/api-gateway/test/` — supertest-based tests

## When this skill should NOT be used

- Unit tests → use `pnpm test` or `pnpm --filter <pkg> test`
- Frontend tests → use Playwright directly via `playwright` skill
- CI debugging → check `.github/workflows/e2e.yml` (uses pre-built `:latest` images, NOT source — see KNOWN_ISSUES #1)

## Skill location

`/home/vladimirmyshkovski/Programs/TypeScript/asdasdasd/.opencode/skills/e2e-tests-kvads/SKILL.md`

This is a **project-level skill** (in `.opencode/skills/`). All agents working on this repo will see it on session start.
