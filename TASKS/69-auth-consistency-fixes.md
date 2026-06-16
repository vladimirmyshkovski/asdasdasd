# 69. Auth API Gateway Consistency Fixes

## Status
✅ **DONE**

## Branch
`69-auth-consistency-fixes`

## Description
Apply 7 consistency fixes to `apps/backend/api-gateway/src/auth/` identified in the consistency audit. Touches only api-gateway — does not affect proto definitions, auth-service, or other consumers.

## Deliverables
- try/catch wrapper added to `account`/`member`/`customrole` controllers (3 controllers, 12 methods total)
- BROKEN try/catch in `team.controller.ts` fixed (replace `BadGatewayException` check with `HttpException`)
- `@Public()` removed from 4 methods (member/getMember, customrole/getCustomRole, invitation/getInvitation, invitation/getInvitationByToken)
- `?? ''` defaults removed from `organization.controller.ts` (4) and `team.controller.ts` (2)
- `description` made required in `organization.model.ts`

## Plan
See [.omo/plans/auth-consistency-fixes.md](/.omo/plans/auth-consistency-fixes.md)
