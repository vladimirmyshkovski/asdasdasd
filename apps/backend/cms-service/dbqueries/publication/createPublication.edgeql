insert Publication {
  # post := (select Post filter Post.id = <uuid>$post),
  content := (select Content filter Content.id = <uuid>$contentId),
  plan := (select Plan filter Plan.id = <uuid>$planId),
  post := (select Post filter Post.id = <uuid>$postId),
  startAt := <datetime>$startAt,
  endAt := <datetime>$endAt
}
