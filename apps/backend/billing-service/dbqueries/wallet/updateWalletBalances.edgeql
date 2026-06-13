update OrganizationResourceWallet
filter .id = <uuid>$id and .isDeleted = false
set {
  balancesJson := <str>$balances_json,
  updatedAt := datetime_of_statement()
}