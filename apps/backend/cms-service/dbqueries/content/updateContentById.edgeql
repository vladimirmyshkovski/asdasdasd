update Content
filter .id = <uuid>$id
set{
    raw := <json>$raw,
    prev := <optional uuid>$prevContentId,
    next := <optional uuid>$nextContentId
}