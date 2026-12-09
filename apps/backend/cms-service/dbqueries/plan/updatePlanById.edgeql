with
  startDate := <optional str>$startDate,
  endDate := <optional str>$endDate,

update Plan
filter .id = <uuid>$id and .organizationId = <uuid>$organizationId
set{
  channelId := <uuid>$channelId,
  name := <str>$name,
  startAt := to_datetime(startDate) if exists(startDate) and len(startDate) > 5
    else .startAt,
  endAt := to_datetime(endDate) if exists(endDate) and len(endDate) > 5
    else .endAt,
}
