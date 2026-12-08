select MessageContent {
  id,
  prev,
  text,
  url
}
filter .content.id = <uuid>$contentId and .content.organizationId = <uuid>$organizationId
offset <optional int32>$offset
limit <optional int32>$limit