select TelegramBot {
  organizationId,
	name,
  token,
} filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
limit 1;
