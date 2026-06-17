select TelegramBot {
  id,
  organizationId,
} filter .organizationId = <uuid>$account
offset <optional int64>$offset
limit <optional int64>$limit
