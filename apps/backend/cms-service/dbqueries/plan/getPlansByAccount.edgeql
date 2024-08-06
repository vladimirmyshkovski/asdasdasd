select Plan {
  id,
  channelId,
  name,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
  createdDate := to_str(.createdAt),
  updatedDate := to_str(.updatedAt),
  deletedDate := to_str(.deletedAt),
  isDeleted
}
filter .channelId = <uuid>$channelId
offset <optional int64>$offset
limit <optional int64>$limit

