select MessageContent {
  content,
  prev,
  text,
  url
}
filter .id = <uuid>$id
limit 1
