update TelegramMessage
filter .tgId = <str>$tgId and .organizationId = <uuid>$organizationId
set{
  messageContentId := <uuid>$messageContentId
}
