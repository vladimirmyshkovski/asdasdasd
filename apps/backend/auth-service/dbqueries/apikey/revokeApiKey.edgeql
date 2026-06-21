with
  key := (select auth::ApiKey filter .id = <uuid>$id and .organization.id = <uuid>$organizationId)
update key
set {
  is_active := false
};
