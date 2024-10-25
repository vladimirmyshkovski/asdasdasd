select TelegramMessage {
  id,
  messageContentId,
  tgId,
}
filter .post.id = <uuid>$postId
offset <optional int32>$offset
limit <optional int32>$limit