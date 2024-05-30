select TelegramApp {
  id,
  account,
  phone,
  active,
  apiHash,
  apiId,
  password
} filter .account = <uuid>$account
offset <optional int64>$offset
limit <optional int64>$limit
