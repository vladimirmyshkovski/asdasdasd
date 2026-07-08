select count(
  auth::Member
  filter .organization.id = <uuid>$organizationId
    and .account.id != <uuid>$accountId
);