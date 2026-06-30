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
filter .actor.actorId = <uuid>$telegramAppId and .orderId = <uuid>$orderId
limit 1