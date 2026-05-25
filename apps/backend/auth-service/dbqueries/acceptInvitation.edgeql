with
  invitation := assert_exists((
    select auth::Invitation
    filter .token = $token
      and not .accepted
      and .expires_at > datetime_current()
  )),
  account := (select auth::Account filter .id = <uuid>$account_id),
  role_name := invitation.role,
  org := invitation.organization,
  custom_role := assert_exists((
    select auth::CustomRole
    filter .organization = org and .name = 'Owner'
    limit 1
  )),
  member := (
    insert auth::Member {
      organization := org,
      account := account,
      role := custom_role
    }
  )
update invitation
set { accepted := true }; select member { id };