update TelegramMessage
filter .tgId = <str>$tgId
set{
  messageContentId := <uuid>$messageContentId
}
