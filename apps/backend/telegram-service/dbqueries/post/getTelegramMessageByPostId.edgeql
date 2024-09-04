select TelegramMessage {
  id,
  messageContentId,
  tgId,
}
filter .post.id = <uuid>$postId
limit 1