with publications := ((
  select Plan {
    publications: {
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
    offset <optional int32>$offset
    limit <optional int32>$limit
  } filter .id = <uuid>$planId
  )).publications
select publications
