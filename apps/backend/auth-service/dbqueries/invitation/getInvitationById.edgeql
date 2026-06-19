select auth::Invitation {
  id,
  email,
  accepted,
  expires_at,
  role: { id, name }
}
filter .id = <uuid>$id
limit 1;
