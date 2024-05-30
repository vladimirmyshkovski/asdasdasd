select TelegramApp {
	account,
	phone,
	apiId,
	apiHash,
  password,
  active,
  sessionString
} filter .id = <uuid>$id
limit 1;
