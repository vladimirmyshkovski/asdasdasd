select auth::Invitation {
  id,
  email,
  organization: { id, name },
  role: { id, name },
  expiresAt,
  accepted
}
filter .token = <str>$token;
