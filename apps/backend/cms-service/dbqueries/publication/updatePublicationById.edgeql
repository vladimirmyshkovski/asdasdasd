with
  startDate := <optional str>$startDate,
  endDate := <optional str>$endDate,

update Publication
filter .id = <uuid>$id
set {
  postId := <optional uuid>$postId,
  channelId := <uuid>$channelId,
  plan := (select Plan filter Plan.id = <uuid>$planId),
  content := (select Content filter Content.id = <uuid>$contentId),
  startAt := to_datetime(startDate) if len(startDate) > 5
    else datetime_of_statement(),
  endAt := to_datetime(endDate) if len(endDate) > 5
    else datetime_of_statement(),
  status := <PublicationStatus>$status
}
