select PublicationJob {
  jobId,
  publicationId := .publication.id,
  startDate := to_str(.startAt),
  endDate := to_str(.endAt)
}
filter .id = <uuid>$id
limit 1
