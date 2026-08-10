select BillingPlan {
  id,
  name,
  displayName,
  priceUsdCents,
  period,
  features: {
    id,
    name,
    resourceType,
    limitMonthly,
    unitPriceCents
  }
}
filter .id = <uuid>$id
