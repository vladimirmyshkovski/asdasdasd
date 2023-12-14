select TelegramApp {
	account,
	phone,
	name,
	apiId,
	apiHash,
  password,
  active,
  sessionString
} filter .id = <uuid>$id
limit 1;
