select MessageContent {
  contentId,
  text,
  url
}
filter .id = <uuid>$id
limit 1
