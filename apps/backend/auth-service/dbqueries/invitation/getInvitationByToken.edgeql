select auth::Invitation {
  id,
  email,
  organization: { id, name },
  role: { id, name },
  expires_at,
  accepted
}
filter .token = <str>$token;
