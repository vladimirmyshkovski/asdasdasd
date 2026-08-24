---
type: workaround
topic: gel-migration-create-needs-tty
discovered_at: 2026-08-22
discovered_by: sisyphus
confidence: high
verified_by_user: false
applies_to: backend
---

**Related:** [KNOWN_ISSUES.md](../../KNOWN_ISSUES.md)

`gel migration create` is **interactive** — it prompts `y/n/c/b/s/q` after each DDL block, and reads from `/dev/tty` (NOT stdin). This means:

- ❌ `echo y | gel migration create` — fails with EOF on `Which action` prompt
- ❌ `docker exec -i ... gel migration create` — same EOF error (no TTY allocation)
- ❌ `script -c ... < /dev/zero` — same, EOF
- ❌ `printf "y\n" | gel migration create` via stdin — same, EOF
- ✅ `expect -c "spawn ...; expect \"Which action\" { send \"y\r\" }"` — works (expect not installed by default)
- ✅ `python3 -c "import pty; pty.openpty()..."` with proper TTY forwarding — works but flaky in this env
- ✅ **Run in your local dev env (interactive terminal)** — most reliable path

## Pattern that worked

```bash
# In local dev env with Gel running + interactive terminal:
cd apps/backend/auth-service
pnpm generate:migration
# Type 'y' at each prompt, migration file appears in dbschema/migrations/
```

## What to do if you can't get TTY

1. **Reduce schema changes** so DDL fits in one block (single `y` confirm)
2. **Manually write migration with verified content hash** — risky, Gel validates name matches blake2b hash of content
3. **Use `gel migration extract`** instead of `create` — extracts already-applied migrations from DB, not applicable for new schemas

## Failed session #41 details

Tried to add `AuditLogEntry` type to auth.esdl. Generated DDL output captured (CREATE SCALAR TYPE + CREATE TYPE blocks) but could NOT write the migration file to host because:
- Docker exec hangs on TTY prompts
- Local host has no gel CLI
- Manual hash guess was wrong (Gel rejected: "Migration name should be `m1jmp3dgyiqetybo6htdidmcxzdoaiuorhyxtsa2roqggsa3s7q2iq`, but `m1auditlog00018abcdefghij` found instead")

## Resume protocol

When picking up #41 again:
1. Source code (audit-log.service.ts + module + index) was deleted in cleanup
2. Need to rewrite source code after migration exists
3. Pattern: add types to esdl → user runs `pnpm generate:migration` locally → commits → I can build wiring on top