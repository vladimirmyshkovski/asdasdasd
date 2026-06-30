---
type: workaround
topic: lifecycle-check-snapshot
discovered_at: 2026-06-29
discovered_by: atlas-orchestrator
confidence: high
verified_by_user: true
applies_to: all
---
**Related:** [KNOWN_ISSUES.md Sec2](../../KNOWN_ISSUES.md)

When Task Lifecycle Check fails on first PR commit:
- DO NOT edit PR body (snapshot bug - doesn't re-trigger CI)
- DO NOT use `gh run rerun` (uses cached body)
- USE: `git commit --allow-empty -m "chore(#N): trigger fresh CI" && git push`
- OR preventively: `pnpm pr` (auto-injects `Closes #N`)
