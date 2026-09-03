select TelegramMessage {
  id,
  post,
  messageContentId,
}
filter .tgId = <str>$tgId and .organizationId = <uuid>$organizationId
limit 1