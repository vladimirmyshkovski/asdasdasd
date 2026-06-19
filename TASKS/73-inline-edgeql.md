# Task #73: Move inline EdgeQL queries to dbqueries/ convention

**Status**: In Progress
**Branch**: `feature/73-inline-edgeql`

---

## Description

After PR #17 (17-3-api-key-infrastructure), 3 db.provider.ts files in auth-service
(team, invitation, role) contain 4 inline `this.$gel.client.queryJSON(...)` calls.
Extract each to `dbqueries/<entity>/<queryName>.edgeql`, regenerate, and update providers.

## Changes

- 4 new `.edgeql` files in `apps/backend/auth-service/dbqueries/`
- 3 modified `db.provider.ts` files
- Regenerated `edgeql/queries.{js,d.ts}`

## References

- `.omo/plans/refactor-inline-edgeql.md`
