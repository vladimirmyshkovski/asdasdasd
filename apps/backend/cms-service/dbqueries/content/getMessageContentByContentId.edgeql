select Content {
  messages: {
    id,
    prev,
    text,
    url,
    position := @position
  }
}
filter .id = <uuid>$contentId and .organizationId = <uuid>$organizationId
limit 1
