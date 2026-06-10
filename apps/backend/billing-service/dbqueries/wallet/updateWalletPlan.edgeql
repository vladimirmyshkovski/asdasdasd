update OrganizationResourceWallet
filter .id = <uuid>$id and .isDeleted = false
set {
  activePlan := (select BillingPlan filter .id = <uuid>$plan_id),
  planExpiresAt := <datetime>$expires_at,
  updatedAt := datetime_of_statement()
}