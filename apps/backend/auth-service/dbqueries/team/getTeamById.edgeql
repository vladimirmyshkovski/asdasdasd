select auth::Team { id, slug, name, is_public }
filter .id = <uuid>$id
limit 1;
