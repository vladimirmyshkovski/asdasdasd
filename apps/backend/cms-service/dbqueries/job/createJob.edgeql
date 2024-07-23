insert PublicationJob {
  jobId := <uuid>$jobId,
  publication := (select Publication filter Publication.id = <uuid>$publicationId),
  startAt := <datetime>$startAt,
  endAt := <datetime>$endAt
}
