insert auth::Member {
  organization := (select auth::Organization filter .id = <uuid>$org_id),
  account := (select auth::Account filter .id = <uuid>$account_id),
  role := (select auth::CustomRole filter .id = <uuid>$role_id),
  joined_at := datetime_of_statement()
}
