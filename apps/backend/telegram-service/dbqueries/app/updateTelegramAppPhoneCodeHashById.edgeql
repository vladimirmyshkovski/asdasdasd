update TelegramApp
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set {
  phoneCodeHash := <str>$phoneCodeHash
}
