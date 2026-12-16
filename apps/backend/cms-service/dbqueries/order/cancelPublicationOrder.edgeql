update PublicationActionOrder
filter .id = <uuid>$id and .publication.organizationId = <uuid>$organizationId
set {
  status := PublicationActionOrderStatus.Canceled,
}
