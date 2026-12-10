---
type: decision
topic: content-versioning-message-sharing
discovered_at: 2026-12-08
discovered_by: opencode
confidence: high
verified_by_user: true
applies_to: [cms-service, telegram-service, api-gateway]
---

# Content versioning: shared MessageContent rows

**Related:** [services/CMS.md → Модель версионирования](../../services/CMS.md)

## Context

`cms-service` stores a content as a chain of versions (`Content.versionId`,
`Content.prev`, `Content.next`). Every version used to own its own
`MessageContent` rows (the link lived on `MessageContent.content`), so
updating a version duplicated **all** messages, even the ones that did not
change. At the same time the old rows had to be kept for the version chain,
so the table grew by `messages × versions`.

## Decision

The reference to the album of messages moved from `MessageContent` to
`Content`:

```
Content      multi messages: MessageContent { position: int64; on target delete allow; }
MessageContent  { id, text, url, prev }   # immutable "generation" of one message
```

- A `MessageContent` row is **shared** by every version that contains the
  unchanged message. The order of the album is stored as a link property
  (`position`), not on the row — the same row can sit at different positions
  in different versions.
- An edited message creates the **next generation** of the row:
  `new.prev = old.id`. The old row stays untouched, so every version of the
  chain can still be diffed and rolled back.
- `prevId` in the payload (`raw.files[].prevId`) is the id of the message of
  the version being updated. A `prevId` that does not belong to that version
  is a **conflict** (`ContentServiceErrorCode.CONFLICT` /
  `CmsServiceErrorCode.CONTENT_CONFLICT`), never a silently created message.
- Rollback is a **new version** composed from the target version: the rows of
  the target are reused (they are shared), the values that differ from the
  current head become the next generation of the current row.
- The new version is always appended **after the head** of the chain
  (`Content.next`), so the chain stays linear even when an older version is
  updated. The rows, on the other hand, are taken from the version that is
  addressed by the request — that is what makes a rollback reuse the rows of
  the older version.
- The whole composition of a version runs in **one Gel transaction**.

## Telegram diff

The published post is compared with the new content by the id of the
`MessageContent` rows:

| Situation | Result |
|---|---|
| the same id on both sides | the message did not change |
| `prev` points to a published row | the published message is edited |
| the row is unknown to the published version | the published message at the same position is edited (rollback) |
| no published counterpart at all | the message was **added** — Telegram cannot extend a published album, so the update is rejected with `CAN_NOT_ADD_FILE_WHILE_EDITING` |

## Options considered

| Option | Why rejected |
|---|---|
| Exclusive "move" of rows between versions | The old version would become empty, so diffing and rollback would break |
| Keep the order implicit (insertion order) | Rows are shared now, the DB does not preserve the order of a multi link |
| Store the position on `MessageContent` | The same row can have different positions in different versions |

## Gotchas found while implementing

- `@gel/generate queries` cannot flatten a link traversal
  (`select (select Content ...).messages { ... }` fails with *"implicit
  reference to an object changes the interpretation of it elsewhere"*).
  Use the nested shape `select Content { messages: { ... } }`.
- Inside a Gel **migration script** the `@position` link property is only
  valid in a shape that is directly inside the `SET` operand — one extra
  level of nesting (`assert_distinct(...)` + `FOR ... UNION`) fails with
  *"invalid reference to link property in top level shape"*.
- The `id` of a Gel migration is the hash of its content: after editing a
  migration file the CLI reports the expected id, it has to be patched in.
