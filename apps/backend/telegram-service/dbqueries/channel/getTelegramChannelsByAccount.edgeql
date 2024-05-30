select TelegramChannel {
  id,
  account,
  app,
  username,
  selected,
  channelId,
  accessHash
} filter .account = <uuid>$account
offset <optional int64>$offset
limit <optional int64>$limit
