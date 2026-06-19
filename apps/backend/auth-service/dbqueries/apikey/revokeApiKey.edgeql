with
  key := (select auth::ApiKey filter .id = <uuid>$id and .organization.id = <uuid>$organization_id)
update key
set {
  is_active := false
};
