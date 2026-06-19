select auth::ApiKey {
  id,
  is_active,
  key_hash,
  organization_id := .organization.id,
  account_id := .created_by.id
}
filter .key_hash = <str>$key_hash
limit 1;
