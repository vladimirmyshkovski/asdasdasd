select auth::ApiKey {
  id,
  name,
  key_prefix,
  is_active,
  created_at
}
filter .organization.id = <uuid>$organization_id
order by .created_at desc;
