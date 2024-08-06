insert Publication {
  channelId := <optional uuid>$channelId,
  content := (select Content filter Content.id = <uuid>$contentId),
  plan := (select Plan filter Plan.id = <uuid>$planId),
  startAt := to_datetime(<optional str>$startDate),
  endAt := to_datetime(<optional str>$endDate),
}
