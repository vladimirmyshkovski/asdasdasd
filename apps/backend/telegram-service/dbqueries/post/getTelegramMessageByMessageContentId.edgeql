select TelegramMessage {
  id,
  post,
  tgId,
}
filter .messageContentId = <uuid>$messageContentId and .organizationId = <uuid>$organizationId
limit 1