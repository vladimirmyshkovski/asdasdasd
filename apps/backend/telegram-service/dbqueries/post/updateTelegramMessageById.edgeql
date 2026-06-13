update TelegramMessage
filter .id = <uuid>$id
set{
  post := (( select TelegramPost filter .id = <uuid>$postId )),
  messageContentId := <uuid>$messageContentId,
  tgId := <str>$tgId
}