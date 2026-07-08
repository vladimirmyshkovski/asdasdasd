update auth::Organization
filter .id = <uuid>$organizationId
set {
  isDeleted := true,
  deletedAt := datetime_current()
};