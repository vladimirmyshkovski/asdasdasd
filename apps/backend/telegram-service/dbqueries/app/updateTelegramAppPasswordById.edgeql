update TelegramApp
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set {
  password := <str>$password
}
