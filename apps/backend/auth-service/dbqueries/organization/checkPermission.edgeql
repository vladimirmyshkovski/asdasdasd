select exists (
  select auth::Member
  filter .account.id = <uuid>$account_id
     and .organization.id = <uuid>$org_id
     and (
       auth::Permission.Owner in array_unpack(.role.permissions)
       or
       <auth::Permission>$permission in array_unpack(.role.permissions)
     )
)
