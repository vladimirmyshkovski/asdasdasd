select TelegramApp {
	account,
	phone,
	apiId,
	apiHash,
  password,
  active,
  sessionString
} filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
limit 1;
