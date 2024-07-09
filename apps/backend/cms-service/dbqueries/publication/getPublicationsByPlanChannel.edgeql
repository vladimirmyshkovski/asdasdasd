select Publication {
    id,
    plan,
    postId,
    content,
    startDate := to_str(.startAt),
    endDate := to_str(.endAt),
    status,
}
filter .plan.channel = <uuid>$channel
offset <optional int64>$offset
limit <optional int64>$limit