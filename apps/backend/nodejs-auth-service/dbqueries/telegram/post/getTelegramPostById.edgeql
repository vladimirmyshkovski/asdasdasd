select TelegramPost {
  channel,
  url,
}
filter .id = <uuid>$id
limit 1
