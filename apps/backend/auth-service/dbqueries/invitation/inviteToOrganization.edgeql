insert auth::Invitation {
  email := <str>$email,
  organization := (select auth::Organization filter .id = <uuid>$orgId),
  role := (select auth::CustomRole filter .id = <uuid>$roleId and .organization.id = <uuid>$orgId),
  token := <str>$token,
  expiresAt := <datetime>$expiresAt
}
