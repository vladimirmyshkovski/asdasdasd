select PublicationJob {
  jobId,
  publicationId := .publication.id,
  # startDate := to_str(.publication.startAt),
  # endDate := to_str(.publication.endAt)
}
filter .id = <uuid>$id
limit 1
