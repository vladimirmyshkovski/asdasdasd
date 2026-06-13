select MessageContent {
  id,
  prev,
  text,
  url
}
filter .content.id = <uuid>$contentId
offset <optional int32>$offset
limit <optional int32>$limit