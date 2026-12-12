insert PaymentInvoice {
  organizationId := <uuid>$organizationId,
  amountCents := <int64>$amountCents,
  currencyCode := <str>$currencyCode,
  status := <PaymentStatus>$status,
  planId := <optional uuid>$planId
}