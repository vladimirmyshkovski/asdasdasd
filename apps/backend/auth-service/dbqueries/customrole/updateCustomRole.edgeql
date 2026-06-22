update auth::CustomRole
filter .id = <uuid>$roleId
set {
  permissions := array_agg((
    for elem in array_unpack(str_split(<str>$permissions, ','))
    union <auth::Permission>elem
  ))
}