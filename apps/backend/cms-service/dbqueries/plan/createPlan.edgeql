insert Plan {
  organizationId := <uuid>$organizationId,
  channelId := <uuid>$channelId,
  name := <str>$name,
  startAt := to_datetime(<optional str>$startDate) ?? datetime_current(),
  endAt := to_datetime(<optional str>$endDate) ?? (datetime_current() + <cal::relative_duration>'1 hour'),
}
