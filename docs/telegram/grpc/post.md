# TelegramPostService (`post.proto`)

Posts and their messages, all scoped through a channel → app → organization
chain.

| RPC | Request → Response | Notes |
|---|---|---|
| `CreateTelegramPost` | `CreateTelegramPostRequest` → `CreateTelegramPostResponse` | Channel id is validated against `organization_id`. |
| `GetTelegramPostById` | `GetTelegramPostByIdRequest` → `GetTelegramPostByIdResponse` | Org scoped. |
| `GetTelegramPostsCountByChannelId` | `…CountByChannelIdRequest` → `…CountByChannelIdResponse` | `0` is valid. |
| `UpdateTelegramPostById` | `UpdateTelegramPostByIdRequest` → `UpdateTelegramPostByIdResponse` | Org scoped. |
| `DeleteTelegramPostById` | `DeleteTelegramPostByIdRequest` → `DeleteTelegramPostByIdResponse` | Cascades messages. |

Example:

```ts
const post = await postRpc.createTelegramPost({
  organizationId,
  channel: channelId,
  ...
});
```
