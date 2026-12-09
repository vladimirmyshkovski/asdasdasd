select auth::CustomRole { id, name, permissions, organization: { id } }
filter .id = <uuid>$id
limit 1;
