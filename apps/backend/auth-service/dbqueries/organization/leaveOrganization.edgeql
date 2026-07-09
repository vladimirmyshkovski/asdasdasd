delete auth::Member
filter .account.id = <uuid>$accountId
  and .organization.id = <uuid>$organizationId;