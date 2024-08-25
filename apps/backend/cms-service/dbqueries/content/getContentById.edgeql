select Content {
  raw,
  versionId,
  prev,
  next
}
filter .id = <uuid>$id
limit 1
