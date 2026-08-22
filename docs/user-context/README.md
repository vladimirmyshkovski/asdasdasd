# User Context

A persistent knowledge base for AI agents. Agents write verified discoveries here so future agents don't ask the user the same questions twice.

## Purpose

This directory serves as the project's institutional memory for things that are not obvious from code. When an agent learns something about user preferences, project conventions, or workarounds for known bugs, it records it here in a structured format. The next agent that encounters the same situation reads it instead of asking the user.

## Scope Separation

| File/Dir | Purpose | Example |
|----------|---------|---------|
| `docs/user-context/preferences/` | User preferences, communication style | language-russian.md |
| `docs/user-context/project-facts/` | Verified project facts, conventions | build-order.md |
| `docs/user-context/decisions/` | Architectural decisions with rationale | worktree-vs-branch.md |
| `docs/user-context/workarounds/` | Workarounds for known issues | lifecycle-check-snapshot.md |
| `docs/KNOWN_ISSUES.md` | Canonical list of all known issues (append-only) | - |
| `.omo/notepads/` | Transient agent scratch (gitignored) | - |

## Subdirectory Purposes

### preferences/
User's explicit preferences regarding language, style, workflow. These are the answers to "how should I communicate with you?" and "how do you like things done?" Each file captures one preference with high confidence, verified by the user.

### project-facts/
Verified facts about the project that are not obvious from reading the code. This includes things like deployment environments, team conventions, external service configurations, and historical context that shaped the project. These are facts you would only know by being told.

### decisions/
Architectural decisions with context, options considered, and rationale. Modeled after Architecture Decision Records but kept lighter. Each entry explains why a particular approach was chosen over alternatives, so future agents don't revisit settled questions.

### workarounds/
Specific step-by-step workarounds for known issues. Each entry cross-references `docs/KNOWN_ISSUES.md` for the upstream issue description. These are battle-tested procedures that work around bugs, platform quirks, or configuration limitations.

### _archive/
Entries that have been superseded or are more than 6 months unverified. Nothing is ever deleted - it moves here. An entry can be restored if it becomes relevant again.

### _needs-review/
Entries flagged as potentially conflicting with existing entries. When the synthesis procedure detects contradictions or duplicates, it copies the conflicting files here with a conflict note attached. A human (or more-informed agent) resolves the conflict later.

## YAML Frontmatter Schema

Every entry file must start with YAML frontmatter:

```yaml
---
type: preference | fact | decision | workaround
topic: <kebab-slug>
discovered_at: <YYYY-MM-DD>
discovered_by: <agent-id>
confidence: high | medium | low
verified_by_user: true | false
applies_to: [frontend, backend, docs, all]
---
```

### Field Descriptions

| Field | Required | Description |
|-------|----------|-------------|
| `type` | yes | One of: preference, fact, decision, workaround |
| `topic` | yes | Unique kebab-case identifier for this entry |
| `discovered_at` | yes | Date the information was first recorded |
| `discovered_by` | yes | Agent ID or username that discovered this |
| `confidence` | yes | How certain we are: high (user-confirmed), medium (strong inference), low (speculation) |
| `verified_by_user` | yes | Has the user explicitly confirmed this? |
| `applies_to` | yes | Which parts of the project this applies to |

## Content Rules

- Only persistent verified facts belong here
- One topic per file
- Russian or English (match the existing style in that subdirectory)
- Code identifiers, file paths, commit messages must be in English
- Cross-references are allowed (use relative Markdown links)

## When to Write

An agent should write a new entry when **all** of these criteria are met:

- [ ] User explicitly stated a preference or fact
- [ ] Agent discovered something non-trivial that will be useful to other agents
- [ ] The information is verifiable (not speculation)
- [ ] The information is stable (not ephemeral state)

## When NOT to Write

Do not write entries for:

- Transient state (current task progress, live errors)
- Guesses, opinions (unless tagged `confidence: low`)
- Obvious project facts (language, framework - those belong in AGENTS.md)

## Discovery Protocol for Agents

A more detailed pass is documented in
[`project-facts/structure-search-pattern.md`](project-facts/structure-search-pattern.md)
(this directory). The minimum lazy pass at session start:

1. **BEFORE asking the user a question** about preferences, conventions, or
   "is this a known bug": read everything in
   `docs/user-context/preferences/`, `docs/user-context/project-facts/`,
   `docs/user-context/decisions/`. Use:

   ```bash
   ls docs/user-context/preferences/ docs/user-context/project-facts/ docs/user-context/decisions/
   grep -ri "<topic-keyword>" docs/user-context/
   ```

2. **BEFORE debugging a known issue**: search both this directory and
   `docs/KNOWN_ISSUES.md` with the user's error verbatim:

   ```bash
   grep -ri "<error-text>" docs/user-context/workarounds/ docs/KNOWN_ISSUES.md
   ```

3. **AFTER learning something new** from the user: write the entry and
   commit it **inline** in the current PR (do NOT open a separate task).

### Grep one-liners by topic

```bash
# service-specific (e.g. cms-service, payment-service)
grep -rli "cms-service\|telegram-service" docs/services/ docs/audits/

# kvads conventions (camelCase, ES+DQL, Gel)
grep -ri "camelcase\|edgeql\|esdl\|gel " docs/AGENT_RULES.md docs/AGENT_IMPLEMENTATION_GUIDE.md

# auth / permissions / api-key
grep -ri "permission\|apikey\|jwt\|pkce" docs/auth/ docs/AUTH.md

# DSH plugin / onnxruntime / MemOS
grep -ri "dsh\|onnxruntime\|memos\|archify" docs/user-context/

# Known CI / e2e / lifecycle issues (cross-link to §...)
grep -nE '^## [0-9]' docs/KNOWN_ISSUES.md
```

## Related Documents

- [SYNTHESIS.md](SYNTHESIS.md) - Maintenance procedure for this directory
- [docs/KNOWN_ISSUES.md](../KNOWN_ISSUES.md) - Canonical list of known issues
- [project-facts/structure-search-pattern.md](project-facts/structure-search-pattern.md) — full discovery pass
