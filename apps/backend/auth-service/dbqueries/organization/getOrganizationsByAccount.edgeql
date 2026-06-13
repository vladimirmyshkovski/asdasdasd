with
  accountId := <uuid>$account_id

select auth::Organization {
  id,
  name,
  created_at,
  deleted,
  members_count := count(.members),
  teams_count := count(.teams),
  roles_count := count(.custom_roles)
}
filter .members.account.id = accountId;
