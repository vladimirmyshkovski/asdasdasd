select TelegramBot {
  organizationId,
	name,
  token,
} filter .id = <uuid>$id and .organizationId = <uuid>$organizationId and .isDeleted = false
limit 1;
