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
filter .plan.channelId = <uuid>$channelId
offset <optional int32>$offset
limit <optional int32>$limit
