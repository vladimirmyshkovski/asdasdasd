select TelegramMessage {
  id,
  post,
  tgId,
}
filter .messageContentId = <uuid>$messageContentId
limit 1