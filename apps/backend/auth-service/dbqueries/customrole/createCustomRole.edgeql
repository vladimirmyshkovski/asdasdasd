insert auth::CustomRole {
  organization := (select auth::Organization filter .id = <uuid>$org_id),
  name := <str>$name,
  permissions := array_agg((
    for elem in array_unpack(str_split(<str>$permissions, ','))
    union <auth::Permission>elem
  ))
}