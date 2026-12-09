select auth::Member {
  id,
  account: { id, email },
  role: { id, name, permissions },
  joinedAt
}
filter .organization.id = <uuid>$orgId;
