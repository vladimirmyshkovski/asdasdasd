update auth::CustomRole
filter .id = <uuid>$role_id
set {
  permissions := array_agg(<auth::Permission>str_split($permissions, ','))
}