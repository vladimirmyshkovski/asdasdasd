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
} filter .username = <str>$username
