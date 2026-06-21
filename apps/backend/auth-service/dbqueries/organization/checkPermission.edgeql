select exists (
  select auth::Member
  filter .account.id = <uuid>$accountId
     and .organization.id = <uuid>$orgId
     and (
       auth::Permission.Owner in array_unpack(.role.permissions)
       or
       <auth::Permission>$permission in array_unpack(.role.permissions)
     )
)
