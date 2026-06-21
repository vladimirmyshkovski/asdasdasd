select auth::Team {
  slug,
  name,
  isPublic,
  member_count := count(.members)
}
filter .organization.id = <uuid>$organizationId;
