select Content {
  isDeleted
}
filter .id = <uuid>$id
limit 1