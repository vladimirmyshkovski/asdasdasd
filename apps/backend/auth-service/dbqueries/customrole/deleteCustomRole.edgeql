delete auth::CustomRole
filter .id = <uuid>$roleId
  and .organization.id = <uuid>$orgId
