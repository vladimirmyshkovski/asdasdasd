update TelegramApp
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set {
  isDeleted := <bool>true,
  deletedAt := datetime_of_statement()
}
