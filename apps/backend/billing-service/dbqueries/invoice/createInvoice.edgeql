insert PaymentInvoice {
  organizationId := <uuid>$organization_id,
  amountCents := <int64>$amount_cents,
  currencyCode := <str>$currency_code,
  status := <PaymentStatus>$status,
  planId := <optional uuid>$plan_id
}