update PublicationActionOrder
filter .id = <uuid>$id and .publication.organizationId = <uuid>$organizationId
set {
  startAt := to_datetime(<str>$startDate),
  endAt := to_datetime(<str>$endDate),
}
