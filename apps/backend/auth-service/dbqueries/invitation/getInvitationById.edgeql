select auth::Invitation {
  id,
  email,
  accepted,
  expiresAt,
  organization: { id },
  role: { id, name }
}
filter .id = <uuid>$id
limit 1;
