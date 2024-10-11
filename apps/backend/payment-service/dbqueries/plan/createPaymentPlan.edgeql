insert PaymentPlan {
  name := <str>$name,
  duration := <duration>$duration,
  amount := (( select PaymentAmount filter .id = <uuid>$amountId ))
}
