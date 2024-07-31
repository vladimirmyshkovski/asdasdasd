select Plan {
  channelId,
  name,
}
filter .id = <uuid>$id
limit 1
