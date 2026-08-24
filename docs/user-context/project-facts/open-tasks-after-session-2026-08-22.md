---
type: fact
topic: open-tasks-after-session-2026-08-22
discovered_at: 2026-08-22
discovered_by: sisyphus
confidence: high
verified_by_user: false
applies_to: all
---

# Open tasks after session 2026-08-22

## Done in develop (this session + prior)

- ✅ **#150** — `proxy-client-module` library MVP (squash `8390fa365`)
- ✅ **#151** — pnpm hoisting fix infra workaround (`31bed643e`)
- ✅ **#152** — `rimraf` → `rm -rf` mechanical replace (`49308faeb`)
- ✅ **#153** — proxy-client → telegram-service integration (`bb3a785de`)
- ✅ **#100, #101** — drift fix (already merged via PR #68, #69; TASKS updated)
- ✅ **#110, #111** — drift fix (already merged; TASKS updated)

## Open and recommended for next session

| # | What | Why | Effort |
|---|------|-----|--------|
| **#154** | Add telegram-service в e2e test infra + `proxy-allocation.e2e-spec.ts` | Closes proxy loop from #153. Requires adding telegram-service to docker-compose (Redis + Gel schema + Bull) | 3-4 h |
| **#41** | AuditLog в auth-service | User-driven feature. Source ready (needs re-write), migration needs `pnpm generate:migration` in user's local TTY env | 2-4 h (incl. migration gen) |
| **#105** | Media API Gateway readiness | Smallest subdomain (5 files MinIO pre-signed URL GQL). No infra dependencies | 2-4 h |

## Open but blocked

- **#102** CMS gap (96→99/100) — 1 pt remaining needs AuditLog (#41) first
- **#103** Telegram readiness — depends on #110 ✅ (done) + #41
- **#104** Billing readiness — has its own blockers (T1-1 auth, T1-2 webhook HMAC, T1-3 signature stub, T1-4 idempotency)
- **W1-W4 CMS refactoring** (#85, #86, #88) — architectural, depends on #84 (done)

## Drift findings

- TASKS/INDEX.md and per-task files sometimes show `[ ]` for tasks already merged to develop. Drift-fix pattern: check `git log develop --grep='#N'` to verify, then update TASKS/* + INDEX
- Last drift-fix commits: `682a38c3c` (#100, #101), `23ff502bb` (#110, #111)