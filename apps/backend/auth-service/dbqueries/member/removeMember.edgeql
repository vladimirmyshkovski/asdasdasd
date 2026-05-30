delete auth::Member
filter .organization.id = <uuid>$org_id
  and .account.id = <uuid>$account_id;