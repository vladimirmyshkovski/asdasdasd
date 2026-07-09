# Auth-Service Scripts

Operational scripts run manually outside the runtime.

## `backfillOrganizations.ts`

Creates a default Organization (named `"<email>'s Workspace"`) + Owner role +
Member link for every Account that does not yet have an active Organization.

### When to run

- Once after deploying migration 00016 (which adds `isDeleted` /
  `deletedAt` to Organization) and the `MockPlanProvider` introduction.
- Idempotent: re-running is safe — accounts that already have an org are
  skipped.

### How to run

```bash
# from repo root, after auth-service build
pnpm --filter @kvads/auth-service db:backfill-orgs

# or directly
tsx apps/backend/auth-service/scripts/backfillOrganizations.ts
```

### Environment

| Variable         | Default          | Description              |
|------------------|------------------|--------------------------|
| `GEL_INSTANCE`   | `auth_service`   | Gel instance name        |
| `GEL_DATABASE`   | `auth_service`   | Gel database name        |

### Output

```
[backfill] Found N accounts; M need an Organization.
[backfill] Created "<email>'s Workspace" for account <email>
...
[backfill] Done.
  Total accounts scanned:  N
  Accounts needing org:     M
  Organizations created:   X
  Skipped (errors):         0
```

Exit code is `0` on full success, `1` if any account failed.