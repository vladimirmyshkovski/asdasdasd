select TelegramApp {
  id,
  organizationId,
  phone,
  active,
  apiHash,
  apiId,
  password
} filter .organizationId = <uuid>$account
offset <optional int64>$offset
limit <optional int64>$limit
