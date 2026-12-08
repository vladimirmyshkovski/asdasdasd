select Content {
  isDeleted
}
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
limit 1