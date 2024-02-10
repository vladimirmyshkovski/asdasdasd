select TelegramChannel {
  id,
  account,
  username,
  selected
} filter .account = <uuid>$account
offset <optional int64>$offset
limit <optional int64>$limit
