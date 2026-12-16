select PublicationJoinsOrder {
  status,
  id,
  amountId,
  publication: {
    id
  },
  publicationId := .publication.id,
  count,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
  expireDate := to_str(.expireAt),
}
filter .id = <uuid>$id and .publication.organizationId = <uuid>$organizationId
