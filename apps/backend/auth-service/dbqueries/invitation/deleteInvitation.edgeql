delete auth::Invitation
filter .id = <uuid>$id
  and .organization.id = <uuid>$orgId
