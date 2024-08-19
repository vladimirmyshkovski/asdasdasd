select MessageContent {
  text,
  url
}
filter .id = <uuid>$id
limit 1
