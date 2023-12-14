select TelegramChannel {
	account,
  raw,
} filter .id = <uuid>$id
limit 1;
