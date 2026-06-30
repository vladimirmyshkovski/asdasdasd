# Synthesis: User-Context Maintenance

## Trigger Conditions

Run this procedure when:
- A quarter has passed since last synthesis (check SYNTHESIS.md modification date)
- Explicitly requested by an agent or user
- File count in docs/user-context/ exceeds 50
- Merge conflict occurs between two agent entries

## Pre-flight

1. `ls docs/user-context/preferences/ docs/user-context/project-facts/ docs/user-context/decisions/ docs/user-context/workarounds/` - collect all non-archive files
2. Build a list of topics per subdirectory
3. Check if SYNTHESIS.md has a "Synthesis History" section - if yes, append; if no, create it

## Analysis Pass

For each file, check 5 criteria:

1. **Duplicates**: Does this topic overlap with another file? Check by reading frontmatter topic field.
2. **Staleness**: `discovered_at` >6 months AND `verified_by_user: false`? Flag as stale.
3. **Contradictions**: Do any two files contradict each other? (e.g., one says "use tabs", another says "use spaces")
4. **Triviality**: Is the content trivial/obvious from project code? (e.g., "this project uses TypeScript")
5. **Unverifiable**: Is the content a guess with no user confirmation? (`confidence: low` AND `verified_by_user: false`)

## Safety Guards (ABSOLUTE)

- NEVER delete any file
- NEVER modify another agent's file
- NEVER touch files in _archive/ or _needs-review/
- When conflicts found: copy files to _needs-review/ with a conflict note
- When duplicates found: file a new entry in _needs-review/ mentioning both
- When stale/unverifiable: move to _archive/

## Output Format

Write a synthesis report:

```markdown
# Synthesis Report YYYY-MM-DD

## Summary
- Total files reviewed: N
- Flagged: N duplicates, N stale, N contradictions, N trivial, N unverifiable

## Details
### Duplicates
- topic-X: overlaps with topic-Y -> filed to _needs-review/

### Stale
- topic-Z (discovered 2025-01, unverified) -> moved to _archive/

## Actions Taken
- Moved N files to _archive/
- Filed N conflicts to _needs-review/
- No files deleted
```

## Commit Procedure

1. Commit on the current feature branch (not separate branch)
2. Commit message: `docs(user-context): #N synthesis YYYY-MM-DD`
3. Include in parent PR (no separate PR)

## Post-Synthesis Checks

- [ ] `_archive/` has only files that were in active dirs
- [ ] `_needs-review/` has only genuine conflicts
- [ ] No files were deleted anywhere
- [ ] README.md still matches actual file structure

## Synthesis History

<!-- Append here after each run -->
