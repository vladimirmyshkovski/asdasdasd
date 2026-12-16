# Task #252: telegram app update end to end

**Status**: Done
**Branch**: `252-telegram-app-update`

---

## Description

`TelegramApp` can be created, read, verified, deactivated and deleted, but
there is no update path: telegram-service only had internal partial updates
(session/password/active/phoneCodeHash) behind `UpdateTelegramAppById`, and
the gateway/GraphQL/frontend expose nothing editable. This is the
`updateTelegramApp` backend prerequisite of #247: let the owner correct an
app's phone, apiId, apiHash or 2FA password; changing phone/apiId/apiHash
resets the stored session and deactivates the app (the session belongs to
those credentials) so it must be verified again.

## Draft Plan

1. proto `app.proto`: new `UpdateTelegramApp` RPC with optional
   phone/api_id/api_hash/password (empty keeps the stored value) and an
   `UpdateTelegramAppSuccessResponse { id, phone, api_id, api_hash, active }`.
2. telegram-service: `updateTelegramApp.edgeql`, regenerate edgeql queries;
   the service loads the current app, computes whether credentials changed,
   clears `sessionString` and sets `active=false` in that case (and
   invalidates the pooled MTProto client), otherwise only updates the
   password; maps `apiId`/`apiHash` exclusivity violations.
3. api-gateway: `UpdateTelegramAppInput`, `updateTelegramApp` mutation with
   `TelegramAppUpdate` permission (same resolver pattern as
   `createTelegramApp`), service method; regenerate `schema.gql`.
4. `libs/gql`: `updateTelegramApp` mutation wrapper.
5. frontend app: `utils/app-form.ts` + test, `AppUpdateForm.astro`,
   `/telegram/apps/[id]/update` page, Update button on the card; notes about
   the session reset; `docs/frontend/APP.md`.
6. TASKS progress.

## Notes

Merged in PR #310 → `92a332313` (2026-12-16).

- Empty field = keep current value, so the password can be changed alone.
- `name` from the create form is not stored anywhere (the DB type has no
  name); update does not introduce it.
