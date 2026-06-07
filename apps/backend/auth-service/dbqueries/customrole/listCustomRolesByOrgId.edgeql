select auth::CustomRole {
  id,
  name,
  permissions
}
filter .organization.id = <uuid>$org_id;
