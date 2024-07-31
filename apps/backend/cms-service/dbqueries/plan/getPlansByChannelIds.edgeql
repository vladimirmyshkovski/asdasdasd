select Plan {
  id,
  channelId,
  name,
  startAt,
  endAt,
  isDeleted
}
filter .channelId in array_unpack(<array<uuid>>$channelIds)
offset <optional int64>$offset
limit <optional int64>$limit
