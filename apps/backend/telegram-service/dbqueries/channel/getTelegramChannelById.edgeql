select TelegramChannel {
  id,
	account,
  username,
  raw,
  selected,
} filter .id = <uuid>$id
limit 1;
