select PublicationJoinsOrder {
  id,
  amountId,
  publication: {
    id
  },
  publicationId := .publication.id,
  count,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .id = <uuid>$id
