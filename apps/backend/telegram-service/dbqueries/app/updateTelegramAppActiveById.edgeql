update TelegramApp
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set {
  active := <bool>$active
}
