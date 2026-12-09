select Publication { id }
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
offset <optional int32>$offset
limit <optional int32>$limit
