select auth::ApiKey {
  id,
  isActive,
  keyHash,
  organizationId := .organization.id,
  accountId := .createdBy.id
}
filter .keyHash = <str>$keyHash
limit 1;
