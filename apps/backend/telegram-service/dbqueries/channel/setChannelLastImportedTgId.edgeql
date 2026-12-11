# Moves the watermark of a channel: the highest telegram message id that was
# already imported. Used to skip old messages and to catch up after downtime.
# The watermark only moves forward - an old group of messages that is imported
# late must not move it back.
update TelegramChannel
filter .id = <uuid>$id and .app.organizationId = <uuid>$organizationId
  and (
    not exists .lastImportedTgId
    or .lastImportedTgId < <int64>$lastImportedTgId
  )
set {
  lastImportedTgId := <int64>$lastImportedTgId
}
