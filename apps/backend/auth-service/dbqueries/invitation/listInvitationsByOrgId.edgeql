select auth::Invitation {
  id,
  email,
  role: { id, name },
  expires_at,
  accepted
}
filter .organization.id = <uuid>$org_id
  and .accepted = <bool>$accepted;
