insert OrganizationResourceWallet {
  organizationId := <uuid>$organization_id,
  balancesJson := '{}',
  planExpiresAt := datetime_of_statement(),
  isActive := true
}