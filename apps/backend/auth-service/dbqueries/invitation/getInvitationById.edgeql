select auth::Invitation {
  id,
  email,
  accepted,
  expiresAt,
  role: { id, name }
}
filter .id = <uuid>$id
limit 1;
