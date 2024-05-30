select Plan {
  channel,
  name,
}
filter .id = <uuid>$id
limit 1