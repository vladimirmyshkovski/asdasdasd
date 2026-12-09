select Publication {
  isDeleted
}
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
