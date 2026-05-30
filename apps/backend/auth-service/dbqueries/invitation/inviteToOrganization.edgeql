insert auth::Invitation {
  email := <str>$email,
  organization := (select auth::Organization filter .id = <uuid>$org_id),
  role := (select auth::CustomRole filter .id = <uuid>$role_id),
  token := <str>$token,
  expires_at := <datetime>$expires_at
}
