# Hotfix Procedure

## When to Use a Hotfix

Use a hotfix branch when production is down, a security vulnerability is actively exploitable, or data loss is occurring. Hotfixes bypass the Draft Plan and architecture review steps required for regular features.

## Branch Naming Convention

```
hotfix/{issue-N}-{slug}
```

- `N` = issue number from TASKS/
- `slug` = short description (kebab-case)

Example: `hotfix/123-payment-deadlock`

## Workflow

1. **Create hotfix branch** from `master`:
   ```
   git checkout master
   git pull origin master
   git checkout -b hotfix/123-payment-deadlock
   ```

2. **Fix the issue** — minimal change to resolve the problem.

3. **Commit** with clear message referencing issue:
   ```
   git commit -m "fix(123): resolve payment deadlock on checkout"
   ```

4. **Open PR** targeting `develop` (not `master`):
   ```
   gh pr create --base develop --hotfix --reviewer @owner
   ```

5. **Merge** after approval.

## After Hotfix

- Update the TASKS/ task: set status to "done", add `hotfix` tag, record the fix summary.
- Delete the hotfix branch after merge.

## Hotfix vs Feature Branch

| Step              | Hotfix          | Feature Branch |
|-------------------|-----------------|---------------|
| Draft Plan        | Skip            | Required      |
| Architecture Review| Skip           | Required      |
| Target branch     | `develop`      | `develop`     |
| Base branch       | `master`        | `develop`     |
| Urgency           | Immediate       | Scheduled     |

## Rollback

If the hotfix causes regression, revert the merge commit and treat as a new hotfix with the `hotfix/` prefix.
