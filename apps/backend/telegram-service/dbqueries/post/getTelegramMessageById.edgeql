select TelegramMessage {
  post,
  messageContentId,
  tgId,
}
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
limit 1