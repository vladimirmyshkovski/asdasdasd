select TelegramBot {
  id,
  organizationId,
  name,
} filter .organizationId = <uuid>$organizationId
offset <optional int64>$offset
limit <optional int64>$limit
