select TelegramBot {
	account,
	name,
  token,
} filter .id = <uuid>$id
limit 1;
