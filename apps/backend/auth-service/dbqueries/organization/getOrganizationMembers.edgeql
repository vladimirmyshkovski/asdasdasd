select auth::Member {
  account: { id, email },
  role: { name },
  joinedAt
}
filter .organization.id = <uuid>$orgId;