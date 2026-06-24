with
  startDate := <optional str>$startDate,
  endDate := <optional str>$endDate,

insert Publication {
  channelId := <optional uuid>$channelId,
  content := (select Content filter Content.id = <uuid>$contentId),
  plan := (select Plan filter Plan.id = <uuid>$planId),
  postId := <optional uuid>$postId,
  startAt := to_datetime(startDate) if len(startDate) > 5
    else datetime_of_statement(),
  endAt := to_datetime(endDate) if len(endDate) > 5
    else datetime_of_statement() + <cal::relative_duration>'1 hour',
  status := <PublicationStatus>$status
}
