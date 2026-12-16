update PublicationActionOrderExecution
filter .id = <uuid>$id and .order.publication.organizationId = <uuid>$organizationId
set {
  status := PublicationActionOrderStatus.Canceled,
}
