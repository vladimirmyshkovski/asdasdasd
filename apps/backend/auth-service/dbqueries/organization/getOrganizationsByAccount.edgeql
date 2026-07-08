with
  accountId := <uuid>$accountId

select auth::Organization {
  id,
  name,
  createdAt,
  members_count := count(.members),
  teams_count := count(.teams),
  roles_count := count(.custom_roles)
}
filter .members.account.id = accountId
  and not .isDeleted;
