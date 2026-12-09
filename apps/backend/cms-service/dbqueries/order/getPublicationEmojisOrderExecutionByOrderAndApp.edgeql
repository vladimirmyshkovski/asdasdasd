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
filter .actor.actorId = <uuid>$telegramAppId and .orderId = <uuid>$orderId and .order.publication.organizationId = <uuid>$organizationId
limit 1