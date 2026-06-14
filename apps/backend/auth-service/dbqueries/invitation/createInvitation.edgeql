select (
  insert auth::Invitation {
    email := <str>$email,
    organization := (select auth::Organization filter .id = <uuid>$org_id),
    role := (select auth::CustomRole filter .id = <uuid>$role_id),
    token := <str>uuid_generate_v4(),
    expires_at := datetime_current() + <duration>'604800s'
  }
) {
  id,
  token
};
