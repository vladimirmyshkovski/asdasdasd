select auth::Member {
  account: { id, email },
  role: { id, name, permissions },
  organization: { id, name },
  joinedAt
}
filter .id = <uuid>$memberId;
