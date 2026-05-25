insert auth::Invitation {
  email := $email,
  organization := (select auth::Organization filter .id = <uuid>$org_id),
  role := <auth::OrgRole>$role,
  token := $token,
  expires_at := <datetime>$expires_at
}