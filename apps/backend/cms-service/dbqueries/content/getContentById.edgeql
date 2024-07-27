select Content {
  raw,
  versionId
}
filter .id = <uuid>$id
limit 1
