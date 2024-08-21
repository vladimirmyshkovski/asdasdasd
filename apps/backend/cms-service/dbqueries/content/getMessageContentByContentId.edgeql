select MessageContent {
  id,
  text,
  url
}
filter .contentId = <uuid>$contentId
offset <optional int32>$offset
limit <optional int32>$limit