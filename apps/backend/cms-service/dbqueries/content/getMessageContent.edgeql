select MessageContent {
  content,
  prev,
  text,
  url
}
filter .id = <uuid>$id and .content.organizationId = <uuid>$organizationId
limit 1
