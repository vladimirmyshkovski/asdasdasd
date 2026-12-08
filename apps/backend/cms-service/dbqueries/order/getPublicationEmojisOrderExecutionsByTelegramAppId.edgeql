select PublicationActionOrderExecution {
  id,
  order: {
    id
  },
  orderId := .order.id,
  actor,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .actor.actorId = <uuid>$telegramAppId and .order.publication.organizationId = <uuid>$organizationId
offset <optional int32>$offset
limit <optional int32>$limit

