update Plan
filter .id = <uuid>$id
set{
    channel := <uuid>$channel,
  name := <str>$name,
  startAt := <datetime>$startAt,
  endAt := <datetime>$endAt
}