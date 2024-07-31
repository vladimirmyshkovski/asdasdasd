select Plan {
  id,
  channelId,
  name,
  startAt,
  endAt,
  isDeleted
}
filter .channelId = <uuid>$channelId
offset <optional int64>$offset
limit <optional int64>$limit

