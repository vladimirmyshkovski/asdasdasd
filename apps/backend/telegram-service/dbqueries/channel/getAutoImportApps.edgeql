# Applications that have at least one channel with auto-import enabled.
# The watcher uses it to know which MTProto clients have to be connected.
select TelegramApp {
  id,
  organizationId,
  apiId,
  apiHash,
  sessionString,
  channels: {
    id,
    username,
    channelId,
    accessHash,
    lastImportedTgId
  } filter .autoImportEnabled = True
}
filter exists (select .channels filter .autoImportEnabled = True)
