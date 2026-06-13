select PaymentPlan {
  id,
  name,
  duration,
  period := to_str(.duration)
}
offset <optional int32>$offset
limit <optional int32>$limit

