select TelegramBot {
	account,
	name,
  token,
} filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
limit 1;
