# Turns the auto-import of a channel on/off.
update TelegramChannel
filter .id = <uuid>$id and .app.organizationId = <uuid>$organizationId
set {
  autoImportEnabled := <bool>$enabled
}
