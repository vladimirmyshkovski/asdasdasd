update Publication
filter .id = <uuid>$id
set {
  postId := <optional uuid>$postId,
  channelId := <uuid>$channelId,
  plan := (select Plan filter Plan.id = <uuid>$planId),
  content := (select Content filter Content.id = <uuid>$contentId),
  startAt := <datetime>$startAt,
  endAt := <datetime>$endAt,
  status := <PublicationStatus>$status
}
