select PublicationActionOrderExecution {
  id,
  status,
  order: {
    id
  },
  orderId := .order.id,
  actor,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .id = <uuid>$id and .order.publication.organizationId = <uuid>$organizationId
