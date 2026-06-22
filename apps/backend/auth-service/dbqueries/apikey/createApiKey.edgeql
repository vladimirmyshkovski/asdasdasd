with
  org := (select auth::Organization filter .id = <uuid>$organizationId),
  account := (select auth::Account filter .id = <uuid>$accountId),
  key := (insert auth::ApiKey {
    organization := org,
    keyHash := <str>$keyHash,
    keyPrefix := <str>$keyPrefix,
    name := <str>$name,
    isActive := true,
    createdBy := account
  })
select key {
  id,
  name,
  keyPrefix,
  isActive,
  createdAt,
  organizationId := .organization.id
};
