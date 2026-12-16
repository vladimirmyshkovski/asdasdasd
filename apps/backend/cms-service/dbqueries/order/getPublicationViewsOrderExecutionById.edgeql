select PublicationActionOrderExecution {
  id,
  status,
  order: {
    id
  },
  actor,
  orderId := .order.id,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .id = <uuid>$id and .order.publication.organizationId = <uuid>$organizationId
