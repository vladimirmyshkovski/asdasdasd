select auth::Member { id }
filter .organization.id = <uuid>$organization_id
limit 1;
