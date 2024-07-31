update Plan
filter .id = <uuid>$id
set{
  channelId := <uuid>$channelId,
  name := <str>$name,
  startAt := <datetime>$startAt,
  endAt := <datetime>$endAt
}
