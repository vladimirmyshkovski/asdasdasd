select TelegramPost {
  channel,
  url,
  raw,
  groupedId,
}
filter .id = <uuid>$id
limit 1
