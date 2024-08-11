select PublicationJoinsOrder {
  id,
  publication: {
    id
  },
  count,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .id = <uuid>$id
