insert Plan {
  channelId := <uuid>$channelId,
  name := <str>$name,
  startAt := to_datetime(<optional str>$startDate),
  endAt := to_datetime(<optional str>$endDate),
}
