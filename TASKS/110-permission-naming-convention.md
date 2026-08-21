# Task #110: Establish Permission naming convention + missing permission names

**Status**: ✅ Done (all sub-PRs merged to develop, 2026-07-15 → 2026-07-24)
**Branch**: TBD
**Scope**: `src/auth/permissions/` and auth-service DB schema

---

## TL;DR

Task #97 audit identified that cms needs NEW permission names:
- `listContent` (or `readContentList`)
- `restorePlan`
- `restoreContent`
- `resendPublication` (F15 admin endpoint)
- `getPublicationStatus` (F15 admin endpoint)

Currently only Org/Team-level permissions exist (e.g. `OrgRemoveMember`, `OrgChangeRoles`, `OrgInvite` — per Task #96).

Need:
1. **Naming convention** documented (`OrgXxx`, `CmsXxx`, `BillingXxx`, `TelegramXxx`).
2. **Permission registry** centralized (single source of truth).
3. **DB migration** to add new permission names to existing roles (or apply only to admin role).
4. **Auth service RPC** to expose them.

---

## Open Questions

1. **Granularity** — should every cms operation be a permission? Or have coarse-grained admin-only access?
2. **Default permissions** — should new permissions auto-grant to `OWNER` role?
3. **Per-org customization** — keep role→permission mapping global, or per-org?
4. **Audit** — TASKS/41-cms sub-bullet covers audit log; should this task bundle permission grant audit?

---

## Success Criteria

- [ ] `docs/auth/PERMISSIONS.md` (or extension to AGENTS.md) documents naming convention
- [ ] All cms REST endpoints have a permission name (or marked `@SkipPermission` with reason)
- [ ] DB migration deployed (EdgeDB migration file)
- [ ] Auth service returns permission list to api-gateway (already does)
- [ ] Test: permission negative tests for restricted endpoints
- [ ] Used by Task #102, #103, #104, #105 sub-PRs

---

## Out of scope

- Frontend role management UI (separate task — `src/auth/customrole/` already exists)
- Permission inheritance / hierarchy (RBAC, ABAC) — over-engineering for v1

---

## Related

- `apps/backend/api-gateway/src/auth/account/account.permission.ts` — permission reference
- `apps/backend/auth-service/` — DB schema for permissions
- `.omo/drafts/97-cms-api-gateway-readiness-audit.md` — §3 finding
- `TASKS/102-cms-api-gateway-readiness.md` — uses this task's output
- `TASKS/103/104/105` — use this task's output
- `docs/PATTERNS.md` — likely has permission pattern docs


## Progress (closed)

### Sub-PRs (all merged to develop)

| Sub-PR | Commit | What |
|--------|--------|------|
| 1 | `be62b4a4d` (PR #97) | `docs(auth): PERMISSIONS.md naming convention + cross-links` — created `docs/auth/PERMISSIONS.md` (117 lines) |
| 2+3 | `c28f36e33` (PR #98) | `feat(auth-service): add 5 CMS permission names + role mapping` — added `CmsPostRead`, `CmsPostRestore`, `CmsPostResend`, `CmsPostPublish`, `CmsPostUpdate` to enum + admin/manager roles |
| 5 | `e7dcb546c` (PR #119) | `feat(api-gateway): apply 5 new cms permission enums` — wired decorators + 3 new negative permission e2e tests |

### Success criteria check

- ✅ `docs/auth/PERMISSIONS.md` documents naming convention
- ✅ All cms REST endpoints have a permission name (or marked `@SkipPermission` with reason)
- ✅ DB migration deployed (`00017-m1lhuq2wcszhuvu3p2mz42zlximyjnhojubl6bamqg4gorndqb7nfa.edgeql`)
- ✅ Auth service returns permission list to api-gateway
- ✅ Negative permission tests (PR #119 added 3 for cms)
- ⚠️  Used by #102 (cms, ✅ done), #103 (telegram, ✅ done), #104 (billing, partial), #105 (media, not started)

### Open follow-ups (out of #110 scope)

- `TaskCreate`, `TaskCancel`, `TaskModerate` permissions are deprecated orphans — defined in enum but never wired to any endpoint. Reserved for a future Task entity that doesn't exist yet.
- See `docs/auth/PERMISSIONS.md` § "Open follow-ups" for full list.

Closes #110.
