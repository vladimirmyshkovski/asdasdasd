select Plan {
  id,
  channel,
  name,
  startAt,
  endAt,
  isDeleted
}
filter .channel in <uuid>channels
offset <optional int64>$offset
limit <optional int64>$limit
