select PaymentPlan {
  id,
  name,
  duration,
  period := to_str(.duration)
} filter .id = <uuid>$id
