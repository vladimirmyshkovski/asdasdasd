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
} filter .id = <uuid>$id and .app.organizationId = <uuid>$organizationId
