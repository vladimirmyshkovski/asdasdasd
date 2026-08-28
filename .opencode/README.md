# OpenCode Local Config — kvads (kvads)

## Why this directory exists

OpenCode sessions in this repository hang 10+ times/day. Root causes:

1. **`codegraph` MCP** auto-attached by `oh-my-openagent@latest` plugin. Indexes
   6167 source files + 26 `node_modules/` dirs on every session start. When
   TUI hangs, codegraph processes leak (5 stacked orphans observed, with
   internal watchdog "Main thread unresponsive for ~60s — killing the wedged
   process").
2. **Heavy global MCPs** (~18 enabled in `~/.config/opencode/opencode.json`)
   — many unused for this project (Playwright, Figma, CloudWatch, DynamoDB,
   Supabase, etc.). Each spawns a process and consumes memory.
3. **9 git worktrees** + Docker daemon + pnpm operations cause I/O pressure.

## What this overrides

`.opencode/settings.json` disables per-project heavy MCPs. Effective on
OpenCode versions that support project-local MCP overrides.

## Manual fix (also applied)

For codegraph (managed by oh-my-openagent plugin, not MCP), disabled via
`~/.config/opencode/oh-my-openagent.json`:
```json
{
  "codegraph": { "enabled": false }
}
```

## Diagnostic commands

```bash
# Hung processes
ps -eo pid,etime,cmd | grep -E 'codegraph|jest|docker|pnpm' | grep -v grep

# File count
find . -name 'node_modules' -prune -o -type f -print | wc -l

# Worktree count
git worktree list | wc -l
```

## Cleanup commands

```bash
# Kill orphan codegraph processes (keep newest 2)
ps -eo pid,etime,cmd | grep 'codegraph.*serve' | grep -v grep \
  | sort -k2 -r | awk 'NR>2 {print $1}' | xargs -r kill -9

# Remove old worktrees
git worktree remove <path>
```

## Project skills

`.opencode/skills/` contains project-level skills auto-loaded by all agents
working in this repo. Add new skills here when you see a recurring pattern
agents keep getting wrong.

| Skill | Trigger |
|-------|---------|
| `e2e-tests-kvads` | "run e2e tests", "tests failing", "verify changes" — runs `pnpm test:e2e:local:teardown` with pre-check for queries files + 6 known failure patterns |

To add a new skill: create `.opencode/skills/<name>/SKILL.md` with frontmatter
(`name`, `description` with trigger verbs) + step-by-step content.
