update TelegramMessage
filter .id = <uuid>$id
set{
  messageContentId := <uuid>$messageContentId
}
