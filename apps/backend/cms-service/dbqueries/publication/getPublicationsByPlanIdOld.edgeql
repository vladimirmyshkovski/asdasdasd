select Publication {
  id,
  plan: {
    id
  },
  postId,
  channelId,
  content: {
    id
  },
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
  status
}
filter Plan.id = <uuid>$planId
offset <optional int32>$offset
limit <optional int32>$limit
