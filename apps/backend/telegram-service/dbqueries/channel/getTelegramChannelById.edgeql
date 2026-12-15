select TelegramChannel {
  id,
  organizationId,

	app: {
    id
  },
  username,
  raw,
  selected,
  channelId,
  accessHash,
  autoImportEnabled
} filter .id = <uuid>$id and (
  not exists <optional uuid>$organizationId
  or .app.organizationId = <uuid>$organizationId
)
