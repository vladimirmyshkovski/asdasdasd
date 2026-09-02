update TelegramChannel
filter .id = <uuid>$id and .app.organizationId = <uuid>$organizationId
set {
  isDeleted := <bool>true,
  deletedAt := datetime_of_statement()
}


