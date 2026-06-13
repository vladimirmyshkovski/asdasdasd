with
  orgId := <uuid>$id

select auth::Organization {
  id,
  name,
  created_at,
  deleted,
  members_count := count(.members),
  teams_count := count(.teams),
  roles_count := count(.custom_roles)
}
filter .id = orgId;
