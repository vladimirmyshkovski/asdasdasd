select TelegramChannel {
  id,
	account,
  username,
  raw,
  selected,
  channelId,
  accessHash
} filter .id = <uuid>$id
limit 1;
