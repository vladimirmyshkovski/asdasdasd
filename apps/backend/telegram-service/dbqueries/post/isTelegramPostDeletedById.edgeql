select TelegramPost {
  isDeleted
}
filter .id = <uuid>$id
limit 1