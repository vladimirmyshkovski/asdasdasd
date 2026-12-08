select (
  update auth::CustomRole
  filter .id = <uuid>$roleId
    and .organization.id = <uuid>$orgId
  set {
    name := <str>$name if <str>$name != '' else .name,
    permissions := array_agg((
      for elem in array_unpack(str_split(<str>$permissions, ','))
      union <auth::Permission>elem
    )) if <str>$permissions != '' else .permissions
  }
) {
  id,
  name,
  permissions,
  organization: { id }
}
