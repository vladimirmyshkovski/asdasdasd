with
  org := (select auth::Organization filter .id = <uuid>$organization_id),
  account := (select auth::Account filter .id = <uuid>$account_id),
  key := (insert auth::ApiKey {
    organization := org,
    key_hash := <str>$key_hash,
    key_prefix := <str>$key_prefix,
    name := <str>$name,
    is_active := true,
    created_by := account
  })
select key {
  id,
  name,
  key_prefix,
  is_active,
  created_at,
  organization_id := .organization.id
};
