select TelegramMessage {
  id,
  messageContentId,
  tgId,
}
filter .post.id = <uuid>$postId and .organizationId = <uuid>$organizationId
offset <optional int32>$offset
limit <optional int32>$limit