select Content {
  raw,
  versionId
}
filter .raw = <json>$raw and .versionId = <str>$versionId and .organizationId = <uuid>$organizationId
