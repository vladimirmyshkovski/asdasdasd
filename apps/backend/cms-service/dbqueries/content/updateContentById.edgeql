update Content
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set{
    raw := <json>$raw,
    prev := <optional uuid>$prevContentId,
    next := <optional uuid>$nextContentId
}