update PublicationActionOrderExecution
filter .order.id = <uuid>$orderId
  and .order.publication.organizationId = <uuid>$organizationId
  and .status in {
    PublicationActionOrderStatus.Created,
    PublicationActionOrderStatus.Processed,
  }
set {
  status := PublicationActionOrderStatus.Canceled,
}
