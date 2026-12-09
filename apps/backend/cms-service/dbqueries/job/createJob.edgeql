insert PublicationJob {
  jobId := <str>$jobId,
  publication := (select Publication filter Publication.id = <uuid>$publicationId and Publication.organizationId = <uuid>$organizationId),
  startAt := <datetime>$startAt,
  endAt := <datetime>$endAt
}
