select Publication {
    id,
    plan,
    post,
    startDate := to_str(.startAt),
    endDate := to_str(.endAt),
    status
}
filter .id = <uuid>$id
