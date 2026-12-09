insert auth::Member {
  organization := (select auth::Organization filter .id = <uuid>$orgId),
  account := (select auth::Account filter .id = <uuid>$accountId),
  role := (select auth::CustomRole filter .id = <uuid>$roleId and .organization.id = <uuid>$orgId),
  joinedAt := datetime_of_statement()
}
