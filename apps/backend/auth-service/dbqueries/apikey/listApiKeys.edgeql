select auth::ApiKey {
  id,
  name,
  keyPrefix,
  isActive,
  createdAt
}
filter .organization.id = <uuid>$organizationId
order by .createdAt desc;
