# Task #243: telegram-service — `updateTelegramChannelById` rejects the auto-import flag

**Status**: In Progress
**Branch**: `feature/243-fix-update-channel-auto-import-flag`
**Source**: runtime error of the auto-import feature (#199) — `updateTelegramChannelById` with `autoImportEnabled: true` fails with `UnknownArgumentError: Unused named argument: "autoImportEnabled"` (Gel client, `ObjectCodec._encodeNamedArgs`).

---

## Problem

`autoImportEnabled` was added to `UpdateTelegramChannelByIdRequest` (proto) and
to the request DTO of telegram-service, but the service forwarded the **whole
request object** to the EdgeQL query:

```ts
const success = await this.database.updateTelegramChannelById(input);
```

The query `dbqueries/channel/updateTelegramChannelById.edgeql` declares the
channel columns only (`id`, `appId`, `username`, `organizationId`, `raw`,
`selected`, `channelId`, `accessHash`). Gel encodes the arguments as named
arguments, so the extra key is rejected:

```
UnknownArgumentError: Unused named argument: "autoImportEnabled"
```

TypeScript did not catch it: the DTO *implements* the generated
`UpdateTelegramChannelByIdArgs` and adds one more optional field — an object
with extra properties is still assignable to the args type, and the error only
appears at runtime, in the Gel driver.

The flag itself is applied by a separate query (`setChannelAutoImport`), so it
must never be part of the channel update query.

## Scope

- `src/channel/dto/channelDto/dbChannelDto/updateTelegramChannelById.dto.ts` —
  `autoImportEnabled` is removed from the **db** DTO (it mirrors the query
  args) and stays in the **request** DTO.
- `src/channel/service/channel.service.ts` — the query args are assembled
  explicitly, so an extra request field can no longer leak into the query as
  an unknown named argument; the flag is still applied through
  `setChannelAutoImport` when it is present.
- `src/channel/service/channel.service.spec.ts` — regression test: the flag is
  never part of the channel query, and it is applied only when it is present.

## Acceptance

- [x] `updateTelegramChannelById` with `autoImportEnabled: true` no longer
      fails with `Unused named argument`
- [x] the flag is written by `setChannelAutoImport` (verified against the
      local Gel instance)
- [x] `pnpm --filter @kvads/telegram-service lint` — green
- [x] `pnpm --filter @kvads/telegram-service build` — green
- [x] `pnpm --filter @kvads/telegram-service exec jest --maxWorkers=2` — green

## Known gap (not in this task)

- The api-gateway does not expose `autoImportEnabled` yet: the GraphQL input
  `UpdateTelegramChannelByIdInput` has no such field, so the flag can only be
  set through a direct gRPC call. Follow-up task.
