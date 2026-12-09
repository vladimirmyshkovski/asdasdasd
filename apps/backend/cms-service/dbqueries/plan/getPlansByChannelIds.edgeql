select Plan {
  id,
  name,
  channelId,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
  createdDate := to_str(.createdAt),
  updatedDate := to_str(.updatedAt),
  deletedDate := to_str(.deletedAt),
  isDeleted,
  totalPublicationsCount,
  archivedPublicationsCount,
  createdPublicationsCount,
  plannedPublicationsCount,
  publishedPublicationsCount,
}
filter .channelId in array_unpack(<array<uuid>>$channelIds) and .organizationId = <uuid>$organizationId
offset <optional int64>$offset
limit <optional int64>$limit
