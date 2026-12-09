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
filter .actor.actorId = <uuid>$telegramAppId
  and .order.publication.organizationId = <uuid>$organizationId
  and .order IS PublicationEmojisOrder
  and (not exists .order.expireAt or .order.expireAt > datetime_current())
offset <optional int32>$offset
limit <optional int32>$limit

