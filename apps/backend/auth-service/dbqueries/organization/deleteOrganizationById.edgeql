with
  orgId := <uuid>$id

update auth::Organization
filter .id = orgId
set {
  deleted := true
};
