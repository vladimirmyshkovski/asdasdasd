select Content {
  messages: {
    id,
    prev,
    text,
    url,
    position := @position
  }
}
filter .id = <uuid>$contentId
limit 1
