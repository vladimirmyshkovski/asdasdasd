select TelegramMessage {
  id,
  post,
  messageContentId,
}
filter .tgId = <str>$tgId
limit 1