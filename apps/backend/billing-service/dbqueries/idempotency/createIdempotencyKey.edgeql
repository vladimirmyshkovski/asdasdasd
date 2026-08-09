insert IdempotencyKey {
  organizationId := <uuid>$organizationId,
  key := <str>$key,
  responseJson := <str>$responseJson,
  expiresAt := <datetime>$expiresAt
}
