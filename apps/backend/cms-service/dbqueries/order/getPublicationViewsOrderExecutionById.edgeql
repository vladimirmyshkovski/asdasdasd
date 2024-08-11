select PublicationActionOrderExecution {
  id,
  order: {
    id
  },
  telegramAppId,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt),
}
filter .id = <uuid>$id
