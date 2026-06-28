select PublicationActionOrderExecution {
  id,
  order: {
    id
  },
  actor,
  orderId := .order.id,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .actor.actorId = <uuid>$telegramAppId
offset <optional int32>$offset
limit <optional int32>$limit
