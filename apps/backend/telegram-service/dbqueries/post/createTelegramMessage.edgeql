insert TelegramMessage {
  post := assert_single((
    select TelegramPost filter .id = <uuid>$postId and .organizationId = <uuid>$organizationId
  )),
  messageContentId := <uuid>$messageContentId,
  tgId := <str>$tgId,
  organizationId := <uuid>$organizationId,
}