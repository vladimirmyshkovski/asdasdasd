with
  org := (select auth::Organization filter .id = <uuid>$organizationId),
  account := (select auth::Account filter .id = <uuid>$accountId),
  key := (insert auth::ApiKey {
    organization := org,
    keyHash := <str>$keyHash,
    keyPrefix := <str>$keyPrefix,
    name := <str>$name,
    is_active := true,
    created_by := account
  })
select key {
  id,
  name,
  keyPrefix,
  is_active,
  createdAt,
  organizationId := .organization.id
};
