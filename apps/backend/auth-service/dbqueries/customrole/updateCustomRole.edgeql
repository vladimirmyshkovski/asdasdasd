update auth::CustomRole
filter .id = <uuid>$role_id
set {
  permissions := array_agg((
    for elem in array_unpack(str_split(<str>$permissions, ','))
    union <auth::Permission>elem
  ))
}