select auth::ApiKey {
  id,
  is_active,
  keyHash,
  organizationId := .organization.id,
  accountId := .created_by.id
}
filter .keyHash = <str>$keyHash
limit 1;
