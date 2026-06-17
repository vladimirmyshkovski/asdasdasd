---

kanban-plugin: basic
created: 2026-06-17

---

# 68. Rewrite docs: Task Lifecycle + Done Criteria

## Description

Add a unified "Task Lifecycle" section to `CONTRIBUTING.md` and a "Done Criteria" section to `docs/VALIDATION.md` that explicitly cover the 6 user-specified task workflow requirements (`TASKS/_WORKFLOW.md` → `feature/{N}-{slug}` → `/start-work` → plan → PR → merge → INDEX.md done). Surgical inserts only — no rewording of existing content. This task itself follows the new lifecycle as a one-time demonstration (eat-own-dog-food).

## Why

- Current docs lack a unified lifecycle that connects `TASKS/_WORKFLOW.md` → branch → `/start-work` → plan → commit → PR → merge → INDEX.md update
- Developers and AI agents need clear "Done Criteria" to know when a task is truly complete (not just code pushed)
- The project needs a documented merge-authority rule (chat-based confirmation) and hotfix exclusion from the main lifecycle

## Acceptance Criteria

- [ ] `CONTRIBUTING.md` has new section `## 2.5. Task Lifecycle (Полный цикл задачи)` with 6-step workflow covering: task creation → branch → plan → PR → merge → INDEX.md done
- [ ] `CONTRIBUTING.md` §4 PR Conventions has explicit Sisyphus-merge exception clause with chat-based authorization
- [ ] `docs/VALIDATION.md` has new section `## §8. Done Criteria — когда задача считается завершённой`
- [ ] "Порядок выполнения" table in `docs/VALIDATION.md` has row 8 for §8 Done Criteria
- [ ] `TASKS/_WORKFLOW.md` has minimal cross-reference in "Adding a New Task" linking to new `CONTRIBUTING.md` §2.5
- [ ] `grep -c "Task Lifecycle" CONTRIBUTING.md` returns ≥2 (header + usage)
- [ ] `grep -c "Done Criteria" docs/VALIDATION.md` returns ≥2 (header + usage in table)
- [ ] `TASKS/INDEX.md` task moves through Backlog → In Progress → Done over course of the work
- [ ] Hotfix scope explicitly excluded from the lifecycle with a note referencing the separate procedure

## Plan

See: `.omo/plans/docs-task-lifecycle-rewrite.md`
