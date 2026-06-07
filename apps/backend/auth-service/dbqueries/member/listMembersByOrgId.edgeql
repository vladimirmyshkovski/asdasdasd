select auth::Member {
  account: { id, email },
  role: { id, name, permissions },
  joined_at
}
filter .organization.id = <uuid>$org_id;
