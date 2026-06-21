select auth::CustomRole {
  id,
  name,
  permissions
}
filter .organization.id = <uuid>$orgId;
