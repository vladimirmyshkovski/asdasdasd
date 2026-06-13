update TelegramPost
filter .id = <uuid>$id
set{
  channel := assert_single((
    select TelegramChannel { id } filter .id = <uuid>$channel
  )),
  url := <str>$url,
  groupedId := <optional str>$groupedId,
  raw := <json>$raw
}
