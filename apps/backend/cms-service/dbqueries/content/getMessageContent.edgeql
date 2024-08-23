select MessageContent {
  content,
  text,
  url
}
filter .id = <uuid>$id
limit 1
