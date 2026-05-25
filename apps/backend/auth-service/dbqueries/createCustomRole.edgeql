insert auth::CustomRole {
  organization := (select auth::Organization filter .id = <uuid>$org_id),
  name := $name,
  permissions := array_agg(<auth::Permission>str_split($permissions, ','))
}