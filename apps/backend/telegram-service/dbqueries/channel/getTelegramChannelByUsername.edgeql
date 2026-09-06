select TelegramChannel {
  id,

	app: {
    id
  },
  username,
  raw,
  selected,
  channelId,
  accessHash
} filter .username = <str>$username and .app.organizationId = <uuid>$organizationId
