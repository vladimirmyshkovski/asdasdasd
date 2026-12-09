update MessageContent
filter .id = <uuid>$id and .content.organizationId = <uuid>$organizationId
set{
    content := (( select Content filter .id = <uuid>$contentId and .organizationId = <uuid>$organizationId )),
    prev := <optional uuid>$prevId,
    text := <optional str>$text,
    url := <optional str>$url
}