select PublicationActionOrderExecution {
  id,
  status,
  actor,
  order: {
    id
  },
  orderId := .order.id,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .id = <uuid>$id and .order.publication.organizationId = <uuid>$organizationId
