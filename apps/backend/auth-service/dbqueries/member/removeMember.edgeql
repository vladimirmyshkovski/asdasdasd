delete auth::Member
filter .organization.id = <uuid>$orgId
  and .account.id = <uuid>$accountId;