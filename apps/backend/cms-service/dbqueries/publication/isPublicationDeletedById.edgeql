select Publication {
  isDeleted
}
filter .id = <uuid>$id
limit 1
