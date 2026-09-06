select TelegramChannel {
  id,
  organizationId,
  app: {
    id
  },
  username,
  selected,
  channelId,
  accessHash
} filter .organizationId = <uuid>$organizationId
offset <optional int64>$offset
limit <optional int64>$limit
