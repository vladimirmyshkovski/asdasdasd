select PublicationActionOrder {
  id,
  status,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
  publication: {
    id
  },
}
filter .id = <uuid>$id and .publication.organizationId = <uuid>$organizationId
