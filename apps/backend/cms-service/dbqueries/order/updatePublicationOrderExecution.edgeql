update PublicationActionOrderExecution
filter .id = <uuid>$id and .order.publication.organizationId = <uuid>$organizationId
set {
  actor := (Platform.Telegram, <uuid>$telegramAppId),
  startAt := to_datetime(<str>$startDate),
  endAt := to_datetime(<str>$endDate),
}
