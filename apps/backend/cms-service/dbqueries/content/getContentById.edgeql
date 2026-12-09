select Content {
  raw,
  versionId,
  prev,
  next
}
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
limit 1
