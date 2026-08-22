---
type: fact
topic: structure-search-pattern
discovered_at: 2026-08-22
discovered_by: atlas-orchestrator
confidence: high
verified_by_user: true
applies_to: [dsh, docs, agents]
---

**Related:** [user-context/README.md](../README.md), [agent-rules.md §Agent Self-Learning](../../AGENT_RULES.md)

When a new DSH session starts, the agent should run a structured
discovery pass **before** answering or asking questions. The pass is
explicit, fast (≤5s), and finds everything that has been written to
the project as agent-institutional-memory.

## Required pass at session start

```bash
# 1. Preferences (Russian language? structural-over-docs?)
ls docs/user-context/preferences/

# 2. Project facts (verified, non-obvious)
ls docs/user-context/project-facts/

# 3. Decisions (architectural, with rationale)
ls docs/user-context/decisions/

# 4. Workarounds (known-issue handling)
ls docs/user-context/workarounds/

# 5. Canonical issue list (append-only)
grep -n '^## [0-9]' docs/KNOWN_ISSUES.md | head -30

# 6. Existing tasks / kanban state
ls TASKS/ | head -40
```

If a topic from the user query matches any of the four `user-context/`
subdirectories, read it **before** answering. If the answer is in
`docs/KNOWN_ISSUES.md`, cite the issue number (e.g. "see §16, не §15").

## Grep one-liners by topic

```bash
# when the user mentions a server name
grep -rli '<name>' docs/services/ docs/audits/

# when the user mentions an error message (e.g., ETIMEDOUT, EADDRINUSE)
grep -ri '<error-text>' docs/KNOWN_ISSUES.md docs/user-context/

# when the user asks about a kvads convention (camelCase, ES+DQL)
grep -ri 'camelcase\|edgel\|edgeql\|gel' docs/AGENT_RULES.md docs/AGENT_IMPLEMENTATION_GUIDE.md

# when the user asks about auth/billing/permissions
grep -ri 'permission\|apikey\|jwt' docs/auth/ docs/services/BILLING.md
```

## When to write a new entry

Write a new entry to `user-context/` **only when** the user has just
explained a non-obvious convention, asked to remember a fact, or the
agent has just discovered a workaround that consumed >1 turn.

Each entry MUST have the YAML frontmatter (`type`, `topic`, `discovered_at`,
`discovered_by`, `confidence`, `verified_by_user`, `applies_to`).

## Anti-patterns

- Do NOT re-read every `user-context/` file on every prompt. The
  discovery pass is **once per session**, with `grep` lookup later
  if a specific topic is asked.
- Do NOT create new entries for routine code-facts that are obvious
  from `git grep` or `rg`.
- Do NOT modify other agents' files. The README rule applies here too.
