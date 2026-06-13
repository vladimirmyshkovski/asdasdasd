select TelegramChannel {
  id,
  account,
  app: {
    id
  },
  username,
  selected,
  channelId,
  accessHash
} filter .app.id = <uuid>$appId
offset <optional int64>$offset
limit <optional int64>$limit
