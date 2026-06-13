select TelegramMessage {
  post,
  messageContentId,
  tgId,
}
filter .id = <uuid>$id
limit 1