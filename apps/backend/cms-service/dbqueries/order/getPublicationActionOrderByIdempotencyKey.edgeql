select PublicationActionOrder {
  id,
} filter .idempotencyKey = <str>$idempotencyKey
  and .publication.organizationId = <uuid>$organizationId
limit 1
