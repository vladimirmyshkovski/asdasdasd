select auth::Team { id, slug, name, isPublic }
filter .id = <uuid>$id
limit 1;
