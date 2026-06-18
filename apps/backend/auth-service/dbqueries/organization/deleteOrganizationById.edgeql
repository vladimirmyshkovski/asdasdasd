with
  orgId := <uuid>$id

delete auth::Organization
filter .id = orgId;
