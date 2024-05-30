select TelegramBot {
  id,
  account,
} filter .account = <uuid>$account
offset <optional int64>$offset
limit <optional int64>$limit
