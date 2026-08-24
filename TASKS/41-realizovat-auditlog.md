# Task #41: Реализовать AuditLog

**Status**: In Progress (AuthService ✓ via PR #148; CMSService ✓ via PR #149; TelegramService ✓ via PR #150; PaymentService pending)
**Branch**: `feature/41-audit-log-auth-service` (PR #148 — squash to develop pending)
**Completed**: 2026-08-23

---

## Description
Реализовать AuditLog
- [x] Для AuthService — PR #148 (schema + service + organization.create hook)
- [ ] Для CMSService (#41.1, follows up)
- [ ] Для TelegramService (#41.2, follows up)
- [ ] Для PaymentService (#41.3, follows up)

## What shipped in PR #148

### Schema (auth.esdl)
- `AuditAction` enum (12 actions: OrganizationCreate, OrganizationUpdate, OrganizationDelete, MemberInvite, MemberJoin, MemberRemove, MemberRoleChange, InvitationCreate, InvitationAccept, InvitationRevoke, ApiKeyCreate, ApiKeyRevoke)
- `AuditLogEntry` type: required actor link, optional organization link, action, resourceType (max 64 chars), resourceId (uuid), metadata (json), createdAt
- 2 indexes: (organization, createdAt), (actor, createdAt)
- `on target delete allow` on both links → audit entries survive org deletion

### Migrations
- `00018-m1kx2qe.edgeql`: Creates types
- `00019-m1ztmej.edgeql`: Adds on-target-delete-allow policy

### Service
- `AuditLogService.recordAction({actorId, action, resourceType, resourceId, organizationId?, metadata?})`
- Direct `client.querySingle` with inline EdgeQL (avoids @gel/generate regen cycle)
- try/catch around insert → audit failures don't break business logic
- skip + warn if organizationId missing (most events need an org context)

### Wiring
- `app.module.ts` imports AuditLogModule
- `organization.module.ts` imports AuditLogModule
- `OrganizationService.createOrganization` calls `auditLog.recordAction()` after success

## Verified
- e2e: 140 passed / 5 skipped / 0 failed
- 15 AuditLogEntry records after e2e run (verified via direct gel query)
- DELETE /auth/organizations/:id still works (constraint relaxed)

## Follow-up tasks
- **#41.1 CMS**: Add `AuditLogEntry` to cms-service schema. Hook into Post create/update/delete/publish/restore/resend.
- **#41.2 Telegram**: Hook into telegram session create/delete. Note: telegram-service has different gel client (separate `tg` db).
- **#41.3 Payment/Billing**: Hook into deposit/withdraw/webhook events. Billing-service has its own gel client.

## Notes
- Pattern: each service gets its own AuditAction enum values + AuditLogEntry type in its esdl (or share via @kvads/gel-module if schema unification happens later)
- For inter-service queries (e.g., "all actions by user X across services"), need either a centralized audit service OR per-service graph traversal
- e2e tests now create 15 audit entries per run — clean up before re-running e2e to avoid stale data (or just let it grow; foreign key is null after delete so no integrity issue)
