select PublicationActionOrderExecution {
  id,
  order: {
    id
  },
  telegramAppId,
  orderId := .order.id,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .telegramAppId = <uuid>$telegramAppId
offset <optional int32>$offset
limit <optional int32>$limit
