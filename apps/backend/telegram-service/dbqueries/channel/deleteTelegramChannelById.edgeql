update TelegramChannel
filter .id = <uuid>$id
set {
  isDeleted := <bool>true,
  deletedAt := datetime_of_statement()
}


