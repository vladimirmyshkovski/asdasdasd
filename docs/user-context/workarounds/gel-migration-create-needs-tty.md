---
type: workaround
topic: gel-migration-create-needs-tty
discovered_at: 2026-08-23
discovered_by: sisyphus
confidence: high
verified_by_user: false
applies_to: backend
---

**Related:** [KNOWN_ISSUES.md](../../KNOWN_ISSUES.md)

# Gel migration generation in non-interactive environments

## Key insight (corrects prior assumption)

`gel migration create` HAS a non-interactive mode. The earlier docs in this file
that said "TTY required" are outdated. The original failure was due to
multi-step DDL blocks (each requiring `y` confirmation), which `--non-interactive`
solves cleanly.

## Flags that work

```bash
gel --no-cli-update-check migration create \
  --non-interactive \
  --allow-unsafe \                    # for schema changes that require opt-in (indexes, etc.)
  --schema-dir /tmp/authwork \        # must contain auth.esdl + complete migrations/ subdir
  --dsn "gel://edgedb:secret@localhost:5656/?tls_security=insecure"
```

## Required workflow (state matters!)

1. **Copy FULL migrations dir to schema-dir**, not just the new one:
   ```bash
   for f in apps/backend/auth-service/dbschema/migrations/*.edgeql; do
     docker cp "$f" "kvads-e2e-edgedb:/tmp/authwork/migrations/$(basename "$f")"
   done
   ```
   Missing migrations → gel fails with "could not find file 00002.edgeql"

2. **`gel migrate` FIRST** to sync DB to last migration in dir:
   ```bash
   gel --no-cli-update-check migrate --schema-dir /tmp/authwork --dsn "..."
   ```
   Without this, `migration create` errors: "Database must be updated to the
   last migration on the filesystem"

3. **THEN `gel migration create`** which diffs schema vs current DB state

4. **`gel migration create` outputs to schema-dir's migrations/ subdir** —
   not to current working directory

## What broke in #41 audit log session

The migration file `00018-m1kx2qe.edgeql` was generated correctly via the
non-interactive flow above. The bigger challenge was getting src code changes
to reach the running container — see `e2e-build-cache.md` (next entry).

## Schema gotcha: link target deletion policy

```gel
type AuditLogEntry {
  link organization -> Organization;  # default: RESTRICT (deletes fail)
}
```

When the user later deletes an Organization, the delete fails with:
> ConstraintViolationError: deletion of auth::Organization (...) is prohibited
> by link target policy — Object is still referenced in link organization of
> auth::AuditLogEntry

Fix: add `on target delete allow` so the audit entry survives with null
organization:

```gel
type AuditLogEntry {
  required link actor -> Account {
    on target delete allow;
  };
  link organization -> Organization {
    on target delete allow;
  };
}
```

This requires a NEW migration (Gel generates one automatically with
`migration create`). Add to e2e flow: run twice — once for the new type,
once after testing to capture the policy change.

## Cached old `00001-m1oq2ly.edgeql` in container /tmp/authwork

If you see "parent migration m1oq2lyxnz... not found" after a container
restart, the container's `/tmp/authwork/` was wiped. Recreate:

```bash
docker exec kvads-e2e-edgedb mkdir -p /tmp/authwork/migrations
docker cp apps/backend/auth-service/dbschema/auth.esdl kvads-e2e-edgedb:/tmp/authwork/
for f in apps/backend/auth-service/dbschema/migrations/*.edgeql; do
  docker cp "$f" "kvads-e2e-edgedb:/tmp/authwork/migrations/$(basename "$f")"
done
```

## When to use `--allow-unsafe`

Gel classifies DDL as safe or unsafe:
- **Safe** (auto-approved): CREATE TYPE, ADD PROPERTY, ADD LINK
- **Unsafe** (requires `--allow-unsafe`): making optional → required,
  changing types, dropping columns

Adding new AuditLogEntry type + 2 indexes is safe. Changing `isDeleted` from
optional → required is unsafe (but Gel does it anyway if existing rows have
defaults).

## Hash naming is computed, NOT user-supplied

Migration file names contain a blake2b-like hash computed from the file
contents: `00018-m1kx2qe.edgeql`. You CANNOT hand-write a name; gel validates
on `migrate`. Trust the tool.