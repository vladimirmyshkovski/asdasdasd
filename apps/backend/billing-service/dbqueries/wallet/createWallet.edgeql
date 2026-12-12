insert OrganizationResourceWallet {
  organizationId := <uuid>$organizationId,
  balancesJson := '{}',
  planExpiresAt := datetime_of_statement(),
  isActive := true
}