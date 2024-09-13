insert TelegramMessage {
  post := (( select TelegramPost filter .id = <uuid>$postId )),
  messageContentId := <uuid>$messageContentId,
  tgId := <str>$tgId
}