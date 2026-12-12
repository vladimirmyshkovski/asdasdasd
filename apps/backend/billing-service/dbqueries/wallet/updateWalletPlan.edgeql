update OrganizationResourceWallet
filter .id = <uuid>$id and .isDeleted = false
set {
  activePlan := (select BillingPlan filter .id = <uuid>$planId),
  planExpiresAt := <datetime>$expiresAt,
  updatedAt := datetime_of_statement()
}