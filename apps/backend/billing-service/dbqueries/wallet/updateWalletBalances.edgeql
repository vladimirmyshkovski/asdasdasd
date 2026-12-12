update OrganizationResourceWallet
filter .id = <uuid>$id and .isDeleted = false
set {
  balancesJson := <str>$balancesJson,
  updatedAt := datetime_of_statement()
}