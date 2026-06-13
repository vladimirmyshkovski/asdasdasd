select auth::Team {
  slug,
  name,
  is_public,
  member_count := count(.members)
}
filter .organization.id = <uuid>$organization_id;
