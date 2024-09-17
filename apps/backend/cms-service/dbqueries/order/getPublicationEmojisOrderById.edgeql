select PublicationEmojisOrder {
  id,
  amountId,
  publication: {
    id
  },
  publicationId := .publication.id,
  emoji: {
    emoji
  },
  count,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .id = <uuid>$id
