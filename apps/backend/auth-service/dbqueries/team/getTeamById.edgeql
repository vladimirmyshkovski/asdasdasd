select auth::Team { id, slug, name, isPublic, organization: { id } }
filter .id = <uuid>$id
limit 1;
