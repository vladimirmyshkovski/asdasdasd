select auth::ApiKey {
  id,
  name,
  keyPrefix,
  is_active,
  createdAt
}
filter .organization.id = <uuid>$organizationId
order by .createdAt desc;
