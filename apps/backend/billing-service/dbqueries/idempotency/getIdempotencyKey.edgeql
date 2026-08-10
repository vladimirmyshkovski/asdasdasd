select IdempotencyKey {
  organizationId,
  key,
  responseJson,
  expiresAt
}
filter .organizationId = <uuid>$organizationId
  and .key = <str>$key
  and .expiresAt > std::datetime_current()
limit 1
