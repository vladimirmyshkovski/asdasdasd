# Task #75: Remove authToken Vestige

**Status**: In Progress
**Branch**: `worktree/api`

---

## Description

`auth_token` is an EdgeDB/Gel auth token that should ONLY exist in ONE RPC: `GetCurrentAccount`. It was erroneously propagated into 18 additional proto message fields across 6 `.proto` files by previous LLM refactoring passes. 17 of those fields are **completely ignored** by auth-service implementations; 1 is a **bug** (stored as `email`). Remove all 18 vestigial fields, fix the bug, and clean up ~32 gateway call-sites that pass `authToken` downstream.

**No new RPCs, no new logic.** Pure cleanup.

## Draft Plan

See `.omo/plans/remove-auth-token-vestige.md`

## Notes

- Keep `GetCurrentAccountRequest.auth_token = 1` (the ONE legitimate field)
- Keep `req.user.token` in `GqlAuthGuard` (needed for `getCurrentAccount`)
- Use `parseGRPCResponse<T>` helper (established convention in `cms/plan`, `billing/*`, `payment/*`)
