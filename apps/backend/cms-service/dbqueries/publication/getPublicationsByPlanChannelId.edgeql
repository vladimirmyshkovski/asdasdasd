select Publication {
    id,
    plan,
    postId,
    channelId,
    content,
    startDate := to_str(.startAt),
    endDate := to_str(.endAt),
    status,
}
filter .plan.channelId = <uuid>$channelId
offset <optional int64>$offset
limit <optional int64>$limit
