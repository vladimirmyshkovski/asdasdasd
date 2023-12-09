update Publication
filter .id = <uuid>$id
set {
  post := (select Post filter Post.id = <uuid>$postId),
  plan := (select Plan filter Plan.id = <uuid>$planId),
  startAt := <datetime>$startAt,
  endAt := <datetime>$endAt,
}
