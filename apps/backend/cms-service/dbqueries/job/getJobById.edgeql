select PublicationJob {
  jobId,
  publicationId := .publication.id,
  # startDate := to_str(.publication.startAt),
  # endDate := to_str(.publication.endAt)
}
filter .id = <uuid>$id and .publication.organizationId = <uuid>$organizationId
limit 1
