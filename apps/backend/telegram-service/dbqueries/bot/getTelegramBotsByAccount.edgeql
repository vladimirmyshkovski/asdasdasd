select TelegramBot {
  id,
  organizationId,
  name,
} filter .organizationId = <uuid>$organizationId and .isDeleted = false
offset <optional int64>$offset
limit <optional int64>$limit
