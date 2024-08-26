select MessageContent {
  content,
  number,
  text,
  url
}
filter .id = <uuid>$id
limit 1
