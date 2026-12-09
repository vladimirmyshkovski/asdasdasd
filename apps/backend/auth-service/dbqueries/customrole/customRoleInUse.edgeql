select (
  exists (select auth::Member filter .role.id = <uuid>$roleId)
  or exists (select auth::Invitation filter .role.id = <uuid>$roleId)
)
