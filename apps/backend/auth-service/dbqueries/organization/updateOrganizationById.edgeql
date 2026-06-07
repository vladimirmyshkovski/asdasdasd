with
  orgId := <uuid>$id,
  newName := <str>$name

update auth::Organization
filter .id = orgId
set {
  name := newName
};
