select PublicationActionOrderExecution {
  id,
  order: {
    id
  },
  orderId := .order.id,
  telegramAppId,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .telegramAppId = <uuid>$telegramAppId and .orderId = <uuid>$orderId
limit 1