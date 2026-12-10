# Moves the watermark of a channel: the highest telegram message id that was
# already imported. Used to skip old messages and to catch up after downtime.
update TelegramChannel
filter .id = <uuid>$id and .app.organizationId = <uuid>$organizationId
set {
  lastImportedTgId := <int64>$lastImportedTgId
}
