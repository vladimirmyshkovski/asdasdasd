update TelegramMessage
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set{
  post := assert_single(( select TelegramPost filter .id = <uuid>$postId and .organizationId = <uuid>$organizationId )),
  messageContentId := <uuid>$messageContentId,
  tgId := <str>$tgId
}