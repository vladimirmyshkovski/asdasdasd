select auth::CustomRole { id, name, permissions }
filter .id = <uuid>$id
limit 1;
