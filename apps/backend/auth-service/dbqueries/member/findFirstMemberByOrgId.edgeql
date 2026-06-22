select auth::Member { id }
filter .organization.id = <uuid>$organizationId
limit 1;
