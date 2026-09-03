update TelegramMessage
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set{
  messageContentId := <uuid>$messageContentId
}
