select auth::Member {
  account: { id, email },
  role: { id, name, permissions },
  organization: { id, name },
  joined_at
}
filter .id = <uuid>$member_id;
