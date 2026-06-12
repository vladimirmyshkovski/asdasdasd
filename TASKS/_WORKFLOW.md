# TASKS Workflow

## Overview

This directory contains all project tasks as the single source of truth. All team members and automated systems reference these files for task management.

## File Layout

```
TASKS/
├── INDEX.md          — Master kanban board (Backlog / In Progress / Done)
├── _WORKFLOW.md      — This file (conventions and workflow)
├── 64-dto-for-api-gateway.md    — Individual task file (example)
├── 8-dependabot-setup.md        — Task file example
└── ...
```

## INDEX.md Structure

### YAML Frontmatter
```yaml
---

kanban-plugin: board

---
```

**DO NOT modify the YAML frontmatter.** It is required by the Obsidian kanban plugin.

### Sections
```
## Backlog     — Tasks not yet started
## In Progress — Tasks currently being worked on
## Done        — Completed tasks
```

### Task Format in INDEX.md
```markdown
- [ ] **N.** Task Title
- [x] **N.** Completed Task
```

## Task Numbering

- **Allocation**: Manual. Before creating a new task, check `INDEX.md` for the highest existing number and use `max(N) + 1`.
- **Never reuse**: Deleted task numbers are permanently retired.
- **Gaps allowed**: Missing numbers (e.g., from deleted tasks) are normal. Do not fill them.

## Individual Task Files

### Format
```markdown
# Task #{N}: {Title}

**Status**: Backlog | In Progress | Done
**Branch**: `{N}-{slug}`

---

## Description
{description from INDEX.md or spec}

## Draft Plan
(future plan, filled before moving to .omo/plans/)

## Notes
(optional notes, links, context)
```

### Filename Convention
- Pattern: `{N}-{slug}.md`
- Slug: lowercase Latin letters, numbers, hyphens
- Example: `64-dto-for-api-gateway.md`, `8-dependabot-setup.md`

### Transliteration Rules (for Cyrillic titles)
- Convert Cyrillic to Latin equivalents
- Example: `Сделать DTO для API Gateway` → `dto-for-api-gateway`

## Branch Naming

```
{N}-{slug}
```

Examples:
- `64-dto-for-api-gateway`
- `8-dependabot-setup`
- `42-audit-log-implementation`

## PR Title Format

```
{N}: {title}
```

Examples:
- `64: DTO for API Gateway`
- `8: DependaBot Setup`
- `42: AuditLog Implementation`

## Edit Boundaries

### Allowed Changes (anyone)
- Edit task description within your task file
- Update Draft Plan section
- Add Notes
- Change task Status (Backlog → In Progress → Done)

### Prohibited Changes (requires PR review)
- Modifying YAML frontmatter in INDEX.md
- Changing section headers (`## Backlog`, `## In Progress`, `## Done`)
- Renumbering tasks
- Deleting Done tasks from INDEX.md
- Changing another developer's task status

## Conflict Resolution

When two branches modify `INDEX.md` simultaneously:

1. Git will detect a merge conflict
2. Manually resolve the conflict — keep both task additions
3. Never delete another developer's task entries
4. If in doubt, ask the task owner before resolving

## Archive Policy

- **Done tasks**: Remain in `INDEX.md` under `## Done` section
- **Task files**: Never deleted — archived with `Done` status
- **No archival folder**: All task files stay in `TASKS/` for history

## Symlink

The Obsidian vault file `Задачи.md` is a **relative symlink** pointing to `TASKS/INDEX.md`:

```bash
Задачи.md -> ../../../Programs/TypeScript/asdasdasd/TASKS/INDEX.md
```

Edits in Obsidian write directly to the repository file. After editing in Obsidian:
```bash
git add TASKS/INDEX.md && git commit -m "{N}: update task description"
```

## v1 Limitations

- No CI/CD integration
- No automated synchronization
- No GitHub Issues integration
- No Obsidian plugins (Dataview, Templater)
- Manual task file creation
- Manual commit after Obsidian edits

## Adding a New Task

1. Find next number: `grep -oP '^\- \[.\] \*\*\K[0-9]+' TASKS/INDEX.md | sort -n | tail -1`
2. Create `TASKS/{N}-{slug}.md` with task format above
3. Add to `INDEX.md` under appropriate section: `- [ ] **{N}.** Task Title`
4. Commit: `git add TASKS/ && git commit -m "feat: add task #{N}"`