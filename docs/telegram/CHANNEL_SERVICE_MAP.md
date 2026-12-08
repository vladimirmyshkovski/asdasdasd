# Channel service split — map and decision

Audit §12 penalised the seven `channel/service/*` classes as hard to navigate.
This document is the navigation aid and the keep/merge decision.

**Decision: keep the split.** Merging would produce one ~2,000-line class that
mixes DB access, MTProto calls, file storage and post orchestration; the cost is
navigation, and that is what this map fixes. A future split into feature modules
(`channel`, `message`, `post`, `reaction`) is allowed but not required.

## Layers

```
channel.controller.ts          gRPC entry (proto *ControllerMethods), @TelegramProxy classification
  └── proxy.service.ts         facade: one method per RPC, pure delegation
        ├── channel.service.ts    channel domain: DB CRUD + channel-level MTProto
        ├── message.service.ts    message domain: send/edit/history/files/pins
        ├── post.service.ts       post orchestration across channel + messages + post DB
        ├── reaction.service.ts   reactions on a post's messages
        └── file.servise.ts       MinIO upload of Telegram files
              └── base.service.ts        app → MTProto client resolution, shared errors
                    ├── channel/provider/client.provider.ts   raw MTProto calls
                    └── channel/provider/db.provider.ts       EdgeQL queries
```

Call direction is one-way: controller → proxy → domain service → provider. A
domain service may call another domain service (`post` → `message`/`channel`,
`reaction` → `post`/`channel`), never the proxy.

## Ownership

| Class | Owns | Does not own |
|---|---|---|
| `base.service.ts` | Resolve `appId` → `TelegramClient`; shared client/DB error mapping. | Business rules, response envelopes. |
| `channel.service.ts` | Channel rows (`get/list/update/delete`, bulk set-admined), `getChannelCredentials`, channel info/participants/join/leave/invite, channel photo, create channel. | Message content, posts, reactions. |
| `message.service.ts` | Send/edit/forward/read/delete messages, history, pinned messages, file download, message content. | Channel credentials lookup (delegates to `channel.service`). |
| `post.service.ts` | Post create/get/update/delete across post DB + messages; content diff application. | Post DB itself (`post/provider`). |
| `reaction.service.ts` | Send/cancel/check reactions on a post's messages. | Resolving post → channel (delegates to `post`/`channel`). |
| `file.servise.ts` | `saveTgFileToMinio` (download MTProto file, upload to MinIO). | Choosing which message/file to save. |
| `proxy.service.ts` | Stable RPC-shaped surface for the controller; no logic. | Anything else. |

Filename typo `file.servise.ts` is kept for import stability; rename only as a
standalone mechanical PR.

## Where a new RPC goes

1. Put the logic in the domain service that owns the entity (`channel`,
   `message`, `post`, `reaction`).
2. Add a delegating method to `proxy.service.ts` only if the controller calls it.
3. Mark `@TelegramProxy()` on the controller method when it performs a live
   Telegram (MTProto) call; leave own-DB handlers unmarked.
4. Return an envelope (`{ success } | { error }`) for expected failures, or
   `rpcError(message, code)` for a structured gRPC status.

## Known split costs (accepted)

- `channel.service.ts` is 761 lines and mixes DB CRUD with MTProto channel
  actions; splitting it into `channel-db` / `channel-mtproto` is possible but
  would touch 35 RPCs.
- `post.service.ts` depends on `message` and `channel`, so `forwardRef` is used.
  Keep new cross-service calls in the same direction to avoid cycles.
