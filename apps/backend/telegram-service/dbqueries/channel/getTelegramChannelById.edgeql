select TelegramChannel {
  id,
	account,
	app: {
    id
  },
  username,
  raw,
  selected,
  channelId,
  accessHash
} filter .id = <uuid>$id
limit 1;
