select auth::Member {
  account: { id, email },
  role: { name },
  joined_at
}
filter .organization.id = <uuid>$org_id;