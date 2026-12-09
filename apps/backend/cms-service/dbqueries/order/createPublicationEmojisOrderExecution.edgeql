
with
  startDate := <optional str>$startDate,
  endDate := <optional str>$endDate,

insert PublicationActionOrderExecution {
  order := (( select PublicationEmojisOrder filter .id = <uuid>$orderId and .publication.organizationId = <uuid>$organizationId )),
  actor := (Platform.Telegram, <uuid>$telegramAppId),
  startAt := to_datetime(startDate) if len(startDate) > 5
    else datetime_of_statement(),
  endAt := to_datetime(endDate) if len(endDate) > 5
    else datetime_of_statement(),
}
