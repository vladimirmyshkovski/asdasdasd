insert Publication {
  content := (select Content filter Content.id = <uuid>$contentId),
  plan := (select Plan filter Plan.id = <uuid>$planId),
  postId := <uuid>$postId,
  startAt := <datetime>$startAt,
  endAt := <datetime>$endAt
}
