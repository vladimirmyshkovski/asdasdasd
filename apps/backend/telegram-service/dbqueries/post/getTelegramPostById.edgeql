select TelegramPost {
  channel,
  url,
  raw,
}
filter .id = <uuid>$id
limit 1
