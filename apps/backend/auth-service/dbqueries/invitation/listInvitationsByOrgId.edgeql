select auth::Invitation {
  id,
  email,
  role: { id, name },
  expiresAt,
  accepted
}
filter .organization.id = <uuid>$orgId
  and .accepted = <bool>$accepted;
