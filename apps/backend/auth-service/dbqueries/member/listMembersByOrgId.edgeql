select auth::Member {
  account: { id, email },
  role: { id, name, permissions },
  joinedAt
}
filter .organization.id = <uuid>$orgId;
