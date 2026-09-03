update TelegramPost
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set{
  channel := assert_single((
    select TelegramChannel { id } filter .id = <uuid>$channel and .app.organizationId = <uuid>$organizationId
  )),
  url := <str>$url,
  groupedId := <optional str>$groupedId,
  raw := <json>$raw
}
