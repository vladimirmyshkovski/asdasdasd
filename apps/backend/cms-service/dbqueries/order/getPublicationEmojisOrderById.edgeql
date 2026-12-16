select PublicationEmojisOrder {
  status,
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
  expireDate := to_str(.expireAt),
  executions: {
    id,
    actor,
    status
  }
  offset <optional int32>$offset 
  limit <optional int32>$limit
}
filter .id = <uuid>$id and .publication.organizationId = <uuid>$organizationId
